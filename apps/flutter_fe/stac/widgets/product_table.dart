import 'package:stac_core/stac_core.dart';
import 'product_table_row.dart';

StacWidget ProductTable() {
  return StacColumn(
    children: [
      _tableHeader(),
      ProductTableRow(
        model: 'Owala FreeSip',
        sizes: '24oz, 32oz, 40oz',
        stock: '240 units',
        location: 'Warehouse A',
      ),
      ProductTableRow(
        model: 'Owala Tumblers',
        sizes: '12oz, 24oz',
        stock: '20 units',
        location: 'Warehouse B',
      ),
    ],
  );
}

StacWidget _tableHeader() {
  return StacContainer(
    padding: StacEdgeInsets.all(12),
    color: '#F2F2F2',
    child: StacRow(
      children: [
        _headerCell('Model', flex: 2),
        _headerCell('Sizes Available'),
        _headerCell('Stock Level'),
        _headerCell('Location'),
      ],
    ),
  );
}

StacWidget _headerCell(String text, {int flex = 1}) {
  return StacExpanded(
    flex: flex,
    child: StacText(
      data: text,
      style: StacTextStyle(
        fontWeight: StacFontWeight.bold,
      ),
    ),
  );
}
