
# Spot Auto Scaling Group ( for cost-optimization )
resource "aws_autoscaling_group" "spot_asg" {
  name                      = "devops-project-asg"
  vpc_zone_identifier       = data.aws_subnets.default.ids
  target_group_arns         = [aws_lb_target_group.main_tg.arn]
  min_size                  = 0
  max_size                  = 2
  desired_capacity          = 0
  health_check_type         = "ELB"
  health_check_grace_period = 180
  metrics_granularity       = "1Minute"
  enabled_metrics = [
    "GroupMinSize",
    "GroupMaxSize",
    "GroupDesiredCapacity",
    "GroupInServiceInstances",
    "GroupTotalInstances"
  ]

  launch_template {
    id      = aws_launch_template.spot_lt.id
    version = "$Latest"
  }

  tag {
    key                 = "Name"
    value               = "devops-project-spot-worker"
    propagate_at_launch = true
  }
}


# Scale-Out Policy (+1 Spot Instance with 120s cooldown for warm-up)
resource "aws_autoscaling_policy" "scale_out" {
  name                   = "scale-out-high-cpu"
  scaling_adjustment     = 1
  adjustment_type        = "ChangeInCapacity"
  cooldown               = 120
  autoscaling_group_name = aws_autoscaling_group.spot_asg.name
}

# Scale-Out Alarm 1: Main Server CPU > 55% (saturating 1 full vCPU core for Node.js)
resource "aws_cloudwatch_metric_alarm" "high_cpu" {
  alarm_name          = "devops-project-alarm"
  comparison_operator = "GreaterThanThreshold"
  evaluation_periods  = 1
  metric_name         = "CPUUtilization"
  namespace           = "AWS/EC2"
  period              = 60
  statistic           = "Average"
  threshold           = 55
  alarm_description   = "Triggers when Main Server CPU exceeds 55% for 1 minute"

  dimensions = {
    InstanceId = aws_instance.devops_server.id
  }

  alarm_actions = [
    aws_autoscaling_policy.scale_out.arn,
    var.sns_topic_arn
  ]
}

# Scale-Out Alarm 2: Main Server Available RAM <= 20% (i.e. >= 80% Used, matching Grafana)
resource "aws_cloudwatch_metric_alarm" "high_ram" {
  alarm_name          = "devops-project-high-ram-alarm"
  comparison_operator = "LessThanOrEqualToThreshold"
  evaluation_periods  = 1
  metric_name         = "mem_available_percent"
  namespace           = "CWAgent"
  period              = 60
  statistic           = "Average"
  threshold           = 20
  treat_missing_data  = "notBreaching"
  alarm_description   = "Triggers when Main Server RAM Used exceeds 80% (mem_available_percent <= 20%) matching Grafana"

  dimensions = {
    InstanceId = aws_instance.devops_server.id
  }

  alarm_actions = [
    aws_autoscaling_policy.scale_out.arn,
    var.sns_topic_arn
  ]
}

# Scale-In Policy & Cluster-Aware Metric Math Alarm
# Only scales in (-1) when ALL targets are healthy, Main Server RAM < 75%, AND BOTH Main Server + ASG Workers CPU <= 30% for 5 minutes.
resource "aws_autoscaling_policy" "scale_in" {
  name                   = "scale-in-low-cpu"
  scaling_adjustment     = -1
  adjustment_type        = "ChangeInCapacity"
  cooldown               = 60
  autoscaling_group_name = aws_autoscaling_group.spot_asg.name
}

resource "aws_cloudwatch_metric_alarm" "low_cpu" {
  alarm_name          = "devops-project-low-cpu-alarm"
  comparison_operator = "LessThanOrEqualToThreshold"
  evaluation_periods  = 1
  threshold           = 30
  treat_missing_data  = "notBreaching"
  alarm_description   = "Cluster-aware Scale-In: triggers only when all ALB targets are healthy, Main RAM < 75%, and max(Main, ASG) CPU <= 30% for 5 min"

  metric_query {
    id          = "e1"
    expression  = "IF(FILL(m3, 0) > 0, 100, IF(FILL(m4, 100) <= 25, 100, MAX([FILL(m1, 0), FILL(m2, 0)])))"
    label       = "ClusterScaleInGuard"
    return_data = true
  }

  metric_query {
    id = "m1"
    metric {
      metric_name = "CPUUtilization"
      namespace   = "AWS/EC2"
      period      = 300
      stat        = "Average"
      dimensions = {
        InstanceId = aws_instance.devops_server.id
      }
    }
  }

  metric_query {
    id = "m2"
    metric {
      metric_name = "CPUUtilization"
      namespace   = "AWS/EC2"
      period      = 300
      stat        = "Average"
      dimensions = {
        AutoScalingGroupName = aws_autoscaling_group.spot_asg.name
      }
    }
  }

  metric_query {
    id = "m3"
    metric {
      metric_name = "UnHealthyHostCount"
      namespace   = "AWS/ApplicationELB"
      period      = 300
      stat        = "Maximum"
      dimensions = {
        TargetGroup  = aws_lb_target_group.main_tg.arn_suffix
        LoadBalancer = aws_lb.main_alb.arn_suffix
      }
    }
  }

  metric_query {
    id = "m4"
    metric {
      metric_name = "mem_available_percent"
      namespace   = "CWAgent"
      period      = 300
      stat        = "Average"
      dimensions = {
        InstanceId = aws_instance.devops_server.id
      }
    }
  }

  alarm_actions = [
    aws_autoscaling_policy.scale_in.arn
  ]
}

