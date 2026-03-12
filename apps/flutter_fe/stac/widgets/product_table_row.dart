import 'package:stac_core/stac_core.dart';

StacWidget ProductTableRow({
  required String model,
  required String sizes,
  required String stock,
  required String location,
}) {
  return StacGestureDetector(
    onTap: StacAction(
      type: StacActionType.openDrawer,
      payload: {
        'model': model,
      },
    ),
    child: StacContainer(
      padding: StacEdgeInsets.all(12),
      border: StacBorder(
        bottom: StacBorderSide(color: '#E0E0E0'),
      ),
      child: StacRow(
        children: [
          _cell(model, link: true, flex: 2),
          _cell(sizes),
          _cell(stock),
          _cell(location),
        ],
      ),
    ),
  );
}

StacWidget _cell(String text, {bool link = false, int flex = 1}) {
  return StacExpanded(
    flex: flex,
    child: StacText(
      data: text,
      style: link
          ? StacTextStyle(
              color: '#1976D2',
              decoration: StacTextDecoration.underline,
            )
          : null,
    ),
  );
}
