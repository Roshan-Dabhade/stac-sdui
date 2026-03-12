import 'dart:convert';
import 'package:http/http.dart' as http;

class TemplateService {

  final String _baseUrl = "http://localhost:4000/api"; //for local testing
  // final String _baseUrl = "http://localhost:4000/api"; //for android emulator

  Future<Map<String, dynamic>> fetchTemplates() async {
    final url = Uri.parse("$_baseUrl/templates");
    final res = await http.get(url);

    if (res.statusCode == 200) {
      return jsonDecode(res.body) as Map<String, dynamic>;
    } else {
      throw Exception(
        "Failed to load templates: ${res.statusCode} - ${res.body}",
      );
    }
  }

  Future<Map<String, dynamic>> fetchMessageById(String templateId) async {
    final url = Uri.parse("$_baseUrl/messages/$templateId");
    final res = await http.get(url);

    if (res.statusCode == 200) {
      return jsonDecode(res.body) as Map<String, dynamic>;
    } else {
      throw Exception(
        "Failed to load message: ${res.statusCode} - ${res.body}",
      );
    }
  }
}
