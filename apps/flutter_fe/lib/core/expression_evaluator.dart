/// Minimal expression evaluator for common @{...} patterns used in payloads.
dynamic evaluateExpression(String expr, Map<String, dynamic> variables) {
 var s = expr.trim();
  if (s.startsWith('@{') && s.endsWith('}')) {
    s = s.substring(2, s.length - 1).trim();
  }

  final singleVar = RegExp(r'^[A-Za-z_]\w*$');
  if (singleVar.hasMatch(s)) {
    return variables[s] ?? s;
  }

  final binOp = RegExp(r'^([A-Za-z_]\w*)\s*([\+\-])\s*(\d+)\s*$');
  final m2 = binOp.firstMatch(s);
  if (m2 != null) {
    final varName = m2.group(1)!;
    final op = m2.group(2)!;
    final numStr = m2.group(3)!;
    final base = variables[varName];
    final numVal = int.tryParse(numStr) ?? 0;
    if (base is num) {
      return (op == '+') ? (base + numVal) : (base - numVal);
    } else if (base is String) {
      final b = num.tryParse(base);
      if (b != null) return (op == '+') ? (b + numVal) : (b - numVal);
    }
  }

  final ternary = RegExp(
    r'^([A-Za-z_]\w*)\s*-\s*(\d+)\s*>\s*(\d+)\s*\?\s*([A-Za-z_]\w*)\s*-\s*(\d+)\s*:\s*(\d+)\s*$',
  );
  final mt = ternary.firstMatch(s);
  if (mt != null) {
    final varLeft = mt.group(1)!;
    final leftSubNum = int.parse(mt.group(2)!);
    final compareTo = int.parse(mt.group(3)!);
    final varExprVar = mt.group(4)!;
    final exprSubNum = int.parse(mt.group(5)!);
    final elseNum = int.parse(mt.group(6)!);

    final leftValRaw = variables[varLeft];
    final leftVal = leftValRaw is num
        ? leftValRaw
        : (num.tryParse(leftValRaw?.toString() ?? '') ?? 0);
    if ((leftVal - leftSubNum) > compareTo) {
      final exprVarVal = variables[varExprVar];
      final exprBase = exprVarVal is num
          ? exprVarVal
          : (num.tryParse(exprVarVal?.toString() ?? '') ?? 0);
      return exprBase - exprSubNum;
    } else {
      return elseNum;
    }
  }

  return expr;
}
