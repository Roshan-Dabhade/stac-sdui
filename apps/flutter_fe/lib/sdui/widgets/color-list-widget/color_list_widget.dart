import 'package:flutter/material.dart';

class HalfCircleWidget extends StatelessWidget {
  final List<String> colors; // ["#FF6B6B", "#4ECDC4"]
  final double size;

  const HalfCircleWidget({
    super.key,
    required this.colors,
    this.size = 25,
  });

  @override
  Widget build(BuildContext context) {
    return CustomPaint(
      size: Size(size, size),
      painter: _HalfCirclePainter(colors: colors),
    );
  }
}

class _HalfCirclePainter extends CustomPainter {
  final List<String> colors;

  _HalfCirclePainter({required this.colors});

  @override
  void paint(Canvas canvas, Size size) {
    final paint = Paint()..style = PaintingStyle.fill;
    final rect = Rect.fromLTWH(0, 0, size.width, size.height);

    double degreeToRadian(double degree) => degree * 3.1415926535897932 / 180;

    // Sweep angle for half-circle
    double sweepAngle = 3.1415926535897932; // 180 degrees in radians

    // Draw first half starting at 45°
    paint.color = _hexToColor(colors[0]);
    canvas.drawArc(rect, degreeToRadian(135), sweepAngle, true, paint);

    // Draw second half starting at 225° (45 + 180)
    paint.color = _hexToColor(colors[1]);
    canvas.drawArc(rect, degreeToRadian(315), sweepAngle, true, paint);
  }

  @override
  bool shouldRepaint(covariant CustomPainter oldDelegate) => false;

  Color _hexToColor(String hex) {
    hex = hex.replaceAll('#', '');
    if (hex.length == 6) hex = 'FF$hex';
    return Color(int.parse(hex, radix: 16));
  }
}
