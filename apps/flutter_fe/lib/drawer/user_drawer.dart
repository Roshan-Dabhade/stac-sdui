import 'package:flutter/material.dart';

class UserDrawer extends StatelessWidget {
  final String userId;

  const UserDrawer({super.key, required this.userId});

  Map<String, dynamic> _getDummyUser(String userId) {
    return userId == '1'
        ? {
            'name': 'Alice',
            'role': 'Admin',
            'email': 'alice@example.com',
          }
        : {
            'name': 'Bob',
            'role': 'Viewer',
            'email': 'bob@example.com',
          };
  }

  @override
  Widget build(BuildContext context) {
    final user = _getDummyUser(userId);

    return SizedBox(
      height: MediaQuery.of(context).size.height * 0.7,
      child: Padding(
        padding: const EdgeInsets.all(16),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text(
              user['name'],
              style: Theme.of(context).textTheme.headlineSmall,
            ),
            const SizedBox(height: 8),
            Text('Role: ${user['role']}'),
            Text('Email: ${user['email']}'),
          ],
        ),
      ),
    );
  }
}
