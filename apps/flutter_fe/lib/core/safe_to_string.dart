/// Defensive helper to convert many dynamic values to String safely.
String? safeToString(dynamic v) {
  try {
    if (v == null) return null;
    if (v is String) return v;
    // Some JS interop objects have non-standard toString shapes; guard it.
    final s = v.toString();
    if (s == 'null') return null;
    return s;
  } catch (_) {
    return null;
  }
}
