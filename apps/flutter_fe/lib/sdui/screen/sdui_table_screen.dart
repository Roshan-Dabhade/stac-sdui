import 'package:flutter/material.dart';
import 'package:stac/stac.dart';
import 'package:stac_core/stac_core.dart';

class SduiTableScreen extends StatefulWidget {
  const SduiTableScreen({super.key});

  @override
  State<SduiTableScreen> createState() => _SduiTableScreenState();
}

class _SduiTableScreenState extends State<SduiTableScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text(
          'Summary Table',
          style: TextStyle(
            color: Colors.white,
            fontWeight: FontWeight.w600,
          ),
        ),
        backgroundColor: const Color(0xFF0B83E5),
      ),

      body: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          // 🔹 Navigation row
          Padding(
            padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 12),
            child: Align(
              alignment: Alignment.centerRight,
              child: ElevatedButton.icon(
                onPressed: () {
                  Navigator.pushNamed(context, '/gallery');
                },
                icon: const Icon(Icons.photo_library_outlined),
                label: const Text('Gallery'),
                style: ElevatedButton.styleFrom(
                  backgroundColor: const Color(0xFF0B83E5),
                  foregroundColor: Colors.white,
                  padding: const EdgeInsets.symmetric(
                    horizontal: 16,
                    vertical: 10,
                  ),
                  shape: RoundedRectangleBorder(
                    borderRadius: BorderRadius.circular(20),
                  ),
                ),
              ),
            ),
          ),

          const SizedBox(height: 12),

          // 🔹 SCROLLABLE SDUI CONTENT
          Expanded(
            child: SingleChildScrollView(
              physics: const AlwaysScrollableScrollPhysics(),
              child: Column(
                children: [
                  // 🔹 First table
                  Padding(
                    padding: const EdgeInsets.symmetric(horizontal: 12),
                    child: Stac.fromNetwork(
                      context: context,
                      request: StacNetworkRequest(
                        url:
                            'http://localhost:4000/api/templates/by-name/owala_summary_table',
                        method: Method.get,
                      ),
                    ),
                  ),

                  const SizedBox(height: 16),

                  // 🔹 Second table
                  Padding(
                    padding: const EdgeInsets.symmetric(horizontal: 12),
                    child: Stac.fromNetwork(
                      context: context,
                      request: StacNetworkRequest(
                        url:
                            'http://localhost:4000/api/templates/by-name/owala_summary_table_pop_up',
                        method: Method.get,
                      ),
                    ),
                  ),

                  const SizedBox(height: 24),
                ],
              ),
            ),
          ),
        ],
      ),
    );
  }
}
