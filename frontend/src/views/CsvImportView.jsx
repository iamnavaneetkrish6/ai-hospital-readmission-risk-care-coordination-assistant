import React, { useState } from 'react';
import {
  Box, Typography, Card, CardContent, Button, Alert,
  Table, TableBody, TableCell, TableContainer, TableHead,
  TableRow, Chip, LinearProgress, Divider
} from '@mui/material';
import UploadFileIcon from '@mui/icons-material/UploadFile';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';
import ErrorOutlineIcon from '@mui/icons-material/ErrorOutline';
import DownloadIcon from '@mui/icons-material/Download';
import PlayArrowIcon from '@mui/icons-material/PlayArrow';
import { patientsApi } from '../services/api';
import { useAuth } from '../context/AuthContext';

export default function CsvImportView() {
  const [selectedFile, setSelectedFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [summary, setSummary] = useState(null);
  const [testingSample, setTestingSample] = useState(false);
  const { currentUser } = useAuth();

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      setSelectedFile(e.target.files[0]);
      setSummary(null);
    }
  };

  const handleUpload = async (fileToUpload = selectedFile) => {
    if (!fileToUpload) {
      alert('Please select a CSV file first.');
      return;
    }
    setUploading(true);
    setSummary(null);

    const formData = new FormData();
    formData.append('file', fileToUpload);
    formData.append('username', currentUser.username);

    try {
      const res = await patientsApi.importCsv(formData);
      setSummary(res);
    } catch (err) {
      console.error(err);
      alert('Upload failed: ' + (err.response?.data?.message || err.message));
    } finally {
      setUploading(false);
    }
  };

  // Quick Demo: Upload the malformed CSV from test data to demonstrate ING-03 & ING-04
  const testMalformedUpload = async () => {
    setTestingSample(true);
    try {
      // Create a mock blob representing malformed CSV rows
      const malformedCsv = 
`encounter_id,patient_nbr,gender,age,time_in_hospital,num_lab_procedures,num_medications,number_inpatient,diag_1,diabetesMed,change
90001,88721,Female,[70-80),4,45,12,0,250,Yes,No
90002,88722,Male,,INVALID_NUMBER,30,10,1,414,No,No
90003,,Female,[60-70),3,20,8,0,428,Yes,Ch
90004,88724,Male,[50-60),2,15,5,0,250,No,No`;

      const blob = new Blob([malformedCsv], { type: 'text/csv' });
      const file = new File([blob], 'patient_encounters_test_validation.csv', { type: 'text/csv' });
      setSelectedFile(file);
      await handleUpload(file);
    } catch (e) {
      console.error(e);
    } finally {
      setTestingSample(false);
    }
  };

  return (
    <Box sx={{ p: 3 }}>
      <Box sx={{ mb: 3 }}>
        <Typography variant="h5" sx={{ fontWeight: 800, color: '#03045E' }}>
          CSV Patient Encounters Ingestion
        </Typography>
        <Typography variant="body2" sx={{ color: '#42617A' }}>
          Batch import patient admission records with schema validation and automated ML inference (PRD Section 5.4 ING-01 to ING-04)
        </Typography>
      </Box>

      {/* Upload Card */}
      <Card sx={{ mb: 3.5, border: '1px solid #ADE8F4', borderRadius: 3 }}>
        <CardContent sx={{ p: 3 }}>
          <Box sx={{
            border: '2px dashed #ADE8F4',
            borderRadius: 3,
            p: 4,
            textAlign: 'center',
            bgcolor: '#F3FAFD',
            mb: 2.5
          }}>
            <UploadFileIcon sx={{ fontSize: 52, color: '#0077B6', mb: 1 }} />
            <Typography variant="h6" sx={{ fontWeight: 700, color: '#03045E', mb: 0.5 }}>
              Select Patient Encounters CSV File
            </Typography>
            <Typography variant="body2" sx={{ color: '#64748B', mb: 2 }}>
              Supports UTF-8 comma-separated records matching the UCI Diabetes clinical schema
            </Typography>

            <input
              type="file"
              accept=".csv"
              style={{ display: 'none' }}
              id="csv-file-input"
              onChange={handleFileChange}
            />
            <label htmlFor="csv-file-input">
              <Button variant="outlined" component="span" size="medium">
                Choose CSV File
              </Button>
            </label>

            {selectedFile && (
              <Box sx={{ mt: 2 }}>
                <Chip
                  label={`Selected: ${selectedFile.name} (${Math.round(selectedFile.size / 1024)} KB)`}
                  onDelete={() => setSelectedFile(null)}
                  color="primary"
                  sx={{ fontWeight: 600 }}
                />
              </Box>
            )}
          </Box>

          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Box sx={{ display: 'flex', gap: 1.5 }}>
              <Button
                variant="outlined"
                color="secondary"
                size="small"
                startIcon={<PlayArrowIcon />}
                onClick={testMalformedUpload}
                disabled={uploading || testingSample}
              >
                Test With Malformed CSV (Verify Validation)
              </Button>
            </Box>

            <Button
              variant="contained"
              color="primary"
              size="medium"
              startIcon={<UploadFileIcon />}
              onClick={() => handleUpload()}
              disabled={!selectedFile || uploading}
            >
              {uploading ? 'Validating & Inferencing...' : 'Start Batch Import'}
            </Button>
          </Box>

          {uploading && <LinearProgress sx={{ mt: 2 }} />}
        </CardContent>
      </Card>

      {/* Validation Result Diagnostic Summary */}
      {summary && (
        <Card sx={{ mb: 3.5, borderLeft: `6px solid ${summary.rejectedRows > 0 ? '#ED6C02' : '#2E7D32'}` }}>
          <CardContent sx={{ p: 3 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 2 }}>
              {summary.rejectedRows === 0 ? (
                <CheckCircleOutlineIcon sx={{ color: '#2E7D32', fontSize: 28 }} />
              ) : (
                <ErrorOutlineIcon sx={{ color: '#ED6C02', fontSize: 28 }} />
              )}
              <Typography variant="h6" sx={{ fontWeight: 700 }}>
                Import Validation Summary: {summary.acceptedRows} of {summary.totalRows} Rows Accepted
              </Typography>
            </Box>

            <Box sx={{ display: 'flex', gap: 2, mb: 2 }}>
              <Chip
                label={`Accepted: ${summary.acceptedRows}`}
                color="success"
                sx={{ fontWeight: 700 }}
              />
              <Chip
                label={`Rejected: ${summary.rejectedRows}`}
                color={summary.rejectedRows > 0 ? 'error' : 'default'}
                sx={{ fontWeight: 700 }}
              />
            </Box>

            {summary.errors && summary.errors.length > 0 && (
              <Box sx={{ mt: 2 }}>
                <Typography variant="subtitle2" sx={{ fontWeight: 700, color: '#C62828', mb: 1 }}>
                  Row-Level Diagnostics (Silently Rejected Rows - ING-04):
                </Typography>
                <TableContainer component={Card} variant="outlined">
                  <Table size="small">
                    <TableHead sx={{ bgcolor: '#FFEBEE' }}>
                      <TableRow>
                        <TableCell sx={{ fontWeight: 700, color: '#C62828', width: 120 }}>Row #</TableCell>
                        <TableCell sx={{ fontWeight: 700, color: '#C62828' }}>Validation Failure Reason</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {summary.errors.map((err, i) => (
                        <TableRow key={i}>
                          <TableCell sx={{ fontWeight: 700 }}>Row {err.rowNumber || 'Header'}</TableCell>
                          <TableCell sx={{ color: '#475569' }}>{err.reason}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>
              </Box>
            )}
          </CardContent>
        </Card>
      )}

      {/* Documented Schema Guidance Table */}
      <Card>
        <CardContent sx={{ p: 3 }}>
          <Typography variant="h6" sx={{ fontWeight: 700, mb: 1 }}>
            Documented Schema Specification (PRD Section 5.4 ING-01)
          </Typography>
          <Typography variant="body2" sx={{ color: '#64748B', mb: 2 }}>
            Input files must contain these exact column names to match model feature mappings
          </Typography>

          <TableContainer>
            <Table size="small">
              <TableHead sx={{ bgcolor: '#F8FAFC' }}>
                <TableRow>
                  <TableCell sx={{ fontWeight: 700 }}>Column Name</TableCell>
                  <TableCell sx={{ fontWeight: 700 }}>Data Type</TableCell>
                  <TableCell sx={{ fontWeight: 700 }}>Required?</TableCell>
                  <TableCell sx={{ fontWeight: 700 }}>Description / Example</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                <TableRow>
                  <TableCell sx={{ fontWeight: 600 }}><code>patient_nbr</code></TableCell>
                  <TableCell>String</TableCell>
                  <TableCell><Chip label="Yes" size="small" color="error" /></TableCell>
                  <TableCell>Unique de-identified patient identifier (e.g. <code>88721</code>)</TableCell>
                </TableRow>
                <TableRow>
                  <TableCell sx={{ fontWeight: 600 }}><code>age</code></TableCell>
                  <TableCell>String</TableCell>
                  <TableCell><Chip label="Yes" size="small" color="error" /></TableCell>
                  <TableCell>Age decile bracket (e.g. <code>[70-80)</code>, <code>[60-70)</code>)</TableCell>
                </TableRow>
                <TableRow>
                  <TableCell sx={{ fontWeight: 600 }}><code>time_in_hospital</code></TableCell>
                  <TableCell>Integer</TableCell>
                  <TableCell><Chip label="Yes" size="small" color="error" /></TableCell>
                  <TableCell>Total length of hospital stay in days (1-14)</TableCell>
                </TableRow>
                <TableRow>
                  <TableCell sx={{ fontWeight: 600 }}><code>num_medications</code></TableCell>
                  <TableCell>Integer</TableCell>
                  <TableCell><Chip label="Yes" size="small" color="error" /></TableCell>
                  <TableCell>Distinct pharmaceuticals administered during encounter</TableCell>
                </TableRow>
                <TableRow>
                  <TableCell sx={{ fontWeight: 600 }}><code>number_inpatient</code></TableCell>
                  <TableCell>Integer</TableCell>
                  <TableCell>Optional</TableCell>
                  <TableCell>Prior inpatient hospital admissions in preceding 12 months</TableCell>
                </TableRow>
                <TableRow>
                  <TableCell sx={{ fontWeight: 600 }}><code>diag_1</code></TableCell>
                  <TableCell>String</TableCell>
                  <TableCell>Optional</TableCell>
                  <TableCell>Primary ICD-9 diagnosis code (e.g. <code>250</code>, <code>414</code>, <code>428</code>)</TableCell>
                </TableRow>
                <TableRow>
                  <TableCell sx={{ fontWeight: 600 }}><code>change</code></TableCell>
                  <TableCell>String</TableCell>
                  <TableCell>Optional</TableCell>
                  <TableCell>Medication dosage adjustment during stay (<code>Ch</code> or <code>No</code>)</TableCell>
                </TableRow>
              </TableBody>
            </Table>
          </TableContainer>
        </CardContent>
      </Card>
    </Box>
  );
}
