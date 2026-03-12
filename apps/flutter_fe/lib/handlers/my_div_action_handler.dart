import 'package:divkit/divkit.dart';
import 'dart:async';
import '../core/payload_extractor.dart';
import '../core/safe_to_string.dart';
import 'package:flutter/foundation.dart';

/// Custom action handler compatible with DivKit examples.
/// Delegates "set_variable" actions to the SDK (super.handleAction)
/// so the SDK's variable storage is updated and the view re-renders.
/// Also notifies a host callback (onVariableChangedLocally) with best-effort
/// {name, value} extracted from the action payload.
class MyDivActionHandler extends DefaultDivActionHandler {
  final void Function(String name, dynamic value)? onVariableChangedLocally;

  MyDivActionHandler({this.onVariableChangedLocally});

  @override
  FutureOr<bool> handleAction(DivContext context, DivActionModel action) async {
    try {
      // Avoid printing the raw action object directly (JS-backend may be minified object).
      debugPrint('Action runtimeType: ${action.runtimeType}');
      try {
        debugPrint(
          'Action model (toString): ${safeToString(action.toString())}',
        );
      } catch (_) {}

      final dynamic dyn = action as dynamic;

      // Build a safe string for any "url-like" field so we never call .contains on non-strings.
      String? urlLikeRaw;
      try {
        // try map-style access first (some runtimes give JS Map)
        if (dyn is Map) {
          urlLikeRaw = safeToString(
            dyn['url'] ??
                dyn['action'] ??
                dyn['type'] ??
                dyn['name'] ??
                dyn['log_id'] ??
                dyn['logId'],
          );
        } else {
          urlLikeRaw = safeToString(
            dyn.url ??
                dyn.action ??
                dyn.type ??
                dyn.name ??
                dyn.log_id ??
                dyn.logId,
          );
        }
      } catch (_) {
        urlLikeRaw = null;
      }

      final String? urlLike = urlLikeRaw; // already string-safe

      // If action appears to be a set_variable (url contains "set_variable"), delegate to SDK handler.
      if (urlLike != null && urlLike.contains('set_variable')) {
        // Let SDK handle the heavy lifting so its internal variable storage updates
        final result = await super.handleAction(context, action);

        // Try to extract {name, value} from payload to keep host/editor in sync.
        try {
          final payloadMap = extractPayload(dyn);

          // common patterns: payloadMap may already contain {name, value}
          if (payloadMap.containsKey('name') &&
              payloadMap.containsKey('value')) {
            final name = safeToString(payloadMap['name']);
            final val = payloadMap['value'];
            if (name != null) onVariableChangedLocally?.call(name, val);
          } else {
            // fallback: try several likely property names on the action object
            String? maybeName;
            dynamic maybeValue;
            try {
              maybeName =
                  safeToString(dyn.variableName) ??
                  safeToString(dyn.name) ??
                  safeToString(dyn.variable) ??
                  safeToString(dyn.payloadName);
            } catch (_) {
              maybeName = null;
            }
            try {
              maybeValue =
                  dyn.value ?? dyn.variableValue ?? dyn.payloadValue ?? dyn.v;
            } catch (_) {
              maybeValue = null;
            }
            if (maybeName != null && maybeValue != null) {
              onVariableChangedLocally?.call(maybeName, maybeValue);
            } else {
              // last-ditch: if payloadMap has a simple 'value' and there's a 'name' in action logId, use that
              final maybeLogId = safeToString(
                dyn.logId ?? dyn.log_id ?? dyn.name ?? dyn.action,
              );
              if (payloadMap.containsKey('value') && maybeLogId != null) {
                onVariableChangedLocally?.call(maybeLogId, payloadMap['value']);
              }
            }
          }
        } catch (e, st) {
          debugPrint('Failed to sync editor variables: $e\n$st');
        }

        return result;
      }

      // For non-set_variable actions, simply fallback to SDK handler.
      return super.handleAction(context, action);
    } catch (err, st) {
      debugPrint('Error in MyDivActionHandler: $err\n$st');
      return super.handleAction(context, action);
    }
  }
}
