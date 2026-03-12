// GENERATED CODE - DO NOT MODIFY BY HAND

part of 'stac_product_selector.dart';

// **************************************************************************
// JsonSerializableGenerator
// **************************************************************************

StacProductSelector _$StacProductSelectorFromJson(Map<String, dynamic> json) =>
    StacProductSelector(
      listTemplate: json['listTemplate'] as Map<String, dynamic>,
      detailTemplate: json['detailTemplate'] as Map<String, dynamic>,
    );

Map<String, dynamic> _$StacProductSelectorToJson(
        StacProductSelector instance) =>
    <String, dynamic>{
      'listTemplate': instance.listTemplate,
      'detailTemplate': instance.detailTemplate,
      'type': instance.type,
    };
