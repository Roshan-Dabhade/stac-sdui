import 'package:stac_core/stac_core.dart';

@StacScreen(screenName: 'product_drawer')
StacWidget productDrawerScreen() {
  return StacDrawer(
    child: StacPadding(
      padding: StacEdgeInsets.all(16),
      child: StacColumn(
        crossAxisAlignment: StacCrossAxisAlignment.start,
        children:  [
          StacText(
            data: 'Owala FreeSip',
            style: StacTextStyle(
              fontSize: 18,
              fontWeight: StacFontWeight.bold,
            ),
          ),
          StacSizedBox(height: 12),
          StacText(data: 'Available Colors'),
          StacText(data: '• Blue\n• Black\n• Peach'),
        ],
      ),
    ),
  );
}
