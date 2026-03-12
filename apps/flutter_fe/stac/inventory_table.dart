import 'package:stac_core/stac_core.dart';

@StacScreen(screenName: 'owala_inventory_table')
StacWidget inventoryTable() {
  return StacScaffold(
    appBar: StacAppBar(
      title: StacText(data: 'Summary Table'),
    ),
    body: StacPadding(
      padding: StacEdgeInsets.all(16),
      child: StacDynamicView(
        request: StacNetworkRequest(
          url: 'http://10.0.2.2:4000/api/messages/owala_summary_table',
          method: 'get',
        ),
        targetPath: 'payload.table.rows',
        template: StacTable(
          border: StacTableBorder(
            all: StacBorderSide(color: '#E0E0E0', width: 1.0),
          ),
          children: [
            // Static Header Row
            StacTableRow(
              decoration: StacBoxDecoration(color: '#F9F9F9'),
              children: [
                StacTableCell(child: _headerText('Model')),
                StacTableCell(child: _headerText('Sizes Available')),
                StacTableCell(child: _headerText('Stock Level')),
                StacTableCell(child: _headerText('Location')),
              ],
            ),
          ],
          // Dynamic Data Rows
          itemTemplate: StacTableRow(
            children: [
              StacTableCell(
                child: StacGestureDetector(
                  onTap: StacAction(
                    actionType: 'custom',
                    code: 'open_drawer',
                    params: {'model': '{{model}}'},
                  ),
                  child: StacPadding(
                    padding: StacEdgeInsets.all(12),
                    child: StacText(
                      data: '{{model}}',
                      style: StacTextStyle(color: '#1976D2', decoration: 'underline'),
                    ),
                  ),
                ),
              ),
              StacTableCell(child: _cellText('{{sizes}}')),
              StacTableCell(child: _stockBadge('{{stock.label}}', '{{stock.color}}')),
              StacTableCell(child: _locationCell('{{location}}')),
            ],
          ),
        ),
      ),
    ),
  );
}

// Helper methods to keep Dart code clean
StacWidget _headerText(String text) => StacPadding(
      padding: StacEdgeInsets.all(12),
      child: StacCenter(child: StacText(data: text, style: StacTextStyle(fontWeight: 'bold'))),
    );

StacWidget _cellText(String data) => StacPadding(
      padding: StacEdgeInsets.all(12),
      child: StacCenter(child: StacText(data: data)),
    );

StacWidget _stockBadge(String label, String color) => StacPadding(
      padding: StacEdgeInsets.all(8),
      child: StacCenter(
        child: StacContainer(
          padding: StacEdgeInsets.symmetric(horizontal: 12, vertical: 6),
          decoration: StacBoxDecoration(color: color, borderRadius: 20),
          child: StacText(data: label, style: StacTextStyle(fontSize: 12, color: '#2E7D32')),
        ),
      ),
    );

StacWidget _locationCell(String loc) => StacPadding(
      padding: StacEdgeInsets.all(12),
      child: StacRow(
        mainAxisAlignment: 'center',
        children: [
          StacIcon(icon: 'location_on', size: 16, color: '#666666'),
          StacSizedBox(width: 4),
          StacText(data: loc, style: StacTextStyle(fontSize: 13)),
        ],
      ),
    );