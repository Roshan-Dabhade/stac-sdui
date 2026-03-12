import 'package:flutter/material.dart';
import 'package:stac/stac.dart';

import '../../model/color-list-model/color_list_model.dart';
import '../../widgets/color-list-widget/color_list_widget.dart';

class ColorListParser extends StacParser<ColorListModel> {
  @override
  String get type => 'colorList';

  @override
  ColorListModel getModel(Map<String, dynamic> json) {
    return ColorListModel.fromJson(json);
  }

  @override
  Widget parse(BuildContext context, ColorListModel model) {
    return Row(
      mainAxisAlignment: MainAxisAlignment.start, // aligns horizontally
      children: model.data.map((colorPair) {
        return Padding(
          padding:
              EdgeInsets.only(right: model.spacing), // spacing horizontally
          child: HalfCircleWidget(
            colors: colorPair,
            size: model.size,
          ),
        );
      }).toList(),
    );
  }
}
