import 'dart:async';
import 'package:flutter/material.dart';
import 'package:stac_framework/stac_framework.dart';

import '../stac_select_product_action.dart';

class StacSelectProductActionParser
    implements StacActionParser<StacSelectProductAction> {
  const StacSelectProductActionParser();

  @override
  String get actionType => 'selectProduct';

  @override
  StacSelectProductAction getModel(
    Map<String, dynamic> json,
  ) =>
      StacSelectProductAction.fromJson(json);

  @override
  FutureOr<dynamic> onCall(
    BuildContext context,
    StacSelectProductAction model,
  ) async {
    // 🔑 Pass selected key back to Flutter
    return model.key;
  }
}
