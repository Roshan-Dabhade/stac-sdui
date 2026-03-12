import 'package:flutter/material.dart';
import 'package:stac/stac.dart';
import 'package:stac_core/stac_core.dart';

class OpenDrawerAction extends StacAction {
  OpenDrawerAction();

  factory OpenDrawerAction.fromJson(Map<String, dynamic> json) {
    return OpenDrawerAction();
  }

  @override
  String get actionType => 'openDrawer';

  @override
  Future<void> execute(BuildContext context) async {
    showModalBottomSheet(
      context: context,
      isScrollControlled: true,
      useRootNavigator: false,
      builder: (bottomSheetContext) {
        // 👇 THIS CONTEXT IS CRITICAL
        return Stac.fromNetwork(
          context: bottomSheetContext, // ✅ CORRECT
          request: StacNetworkRequest(
            url:
                'http://localhost:4000/api/templates/by-name/custom_bottom_sheet',
            method: Method.get,
          ),
        );
      },
    ).then((value) {
      // 👇 THIS IS WHERE YOU CHECK IT
      debugPrint('Bottom sheet closed with: $value');
    });
  }
}
