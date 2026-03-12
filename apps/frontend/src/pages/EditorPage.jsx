// src/pages/EditorPage.jsx
import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import EditorWrapper from '../components/EditorWrapper';
import { Container, Stack, Button, Typography } from '@mui/material';

export default function EditorPage() {
  const { templateId } = useParams(); // 'new' or id
  const navigate = useNavigate();

  return (
    <Container maxWidth="xxl" sx={{ py: 2, }} >
      <Stack direction="row" alignItems="center" spacing={2}>
        <Button variant="outlined" onClick={() => navigate(-1)}>← Back</Button>
        <Typography variant="h5">{templateId === 'new' ? 'Create Template' : `Editing: ${templateId}`}</Typography>
        <Box sx={{ flex: 1 }} />
        <Button variant="outlined" onClick={() => navigate('/')}>Templates</Button>
      </Stack>

      <EditorWrapper templateId={templateId} />
    </Container>
  );
}

// small helper Box import
import { Box } from '@mui/system';