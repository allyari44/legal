import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { toast } from 'react-toastify';
import './AdminReports.css';

function AdminReports() {
  const [lawyers, setLawyers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [reportType, setReportType] = useState('overview');
  const [reportData, setReportData] = useState(null);
  const [generating, setGenerating] = useState(false);

  useEffect(() => {
    fetchLawyers();
  }, []);

  const fetchLawyers = async () => {
    setLoading(true);
    try {
      const response = await api.get('/lawyers/index.php?limit=1000');
      const data = Array.isArray(response.data) ? response.data : 
                   (response.data.data ? response.data.data : []);
      setLawyers(data);
    } catch (error) {
      console.error('Error fetching lawyers:', error);
      toast.error('Failed to fetch data');
    } finally {
      setLoading(false);
    }
  };

  const generateOverviewReport = () => {
    const activeLicenses = lawyers.filter(l => l.license_status === 'ACTIVE').length;
    const verifiedProfiles = lawyers.filter(l => l.verified).length;
    
    const data = {
      title: 'System Overview Report',
      generatedDate: new Date().toLocaleDateString(),
      summary: {
        totalLawyers: lawyers.length,
        activeLicenses,
        inactiveLicenses: lawyers.length - activeLicenses,
        verifiedProfiles,
        pendingVerification: lawyers.length - verifiedProfiles
      }
    };

    setReportData(data);
  };

  const generateRegionReport = () => {
    const regionMap = {};
    lawyers.forEach(lawyer => {
      if (lawyer.locations && Array.isArray(lawyer.locations)) {
        lawyer.locations.forEach(location => {
          const region = location.region || 'Unknown';
          if (!regionMap[region]) {
            regionMap[region] = {
              region,
              total: 0,
              active: 0,
              inactive: 0,
              verified: 0,
              unverified: 0
            };
          }
          regionMap[region].total++;
          if (lawyer.license_status === 'ACTIVE') regionMap[region].active++;
          else regionMap[region].inactive++;
          if (lawyer.verified) regionMap[region].verified++;
          else regionMap[region].unverified++;
        });
      }
    });

    const data = {
      title: 'Lawyers per Region Report',
      generatedDate: new Date().toLocaleDateString(),
      details: Object.values(regionMap).sort((a, b) => b.total - a.total)
    };

    setReportData(data);
  };

  const generateLawCoverageReport = () => {
    const areaMap = {};
    lawyers.forEach(lawyer => {
      if (lawyer.areas_of_law && Array.isArray(lawyer.areas_of_law)) {
        lawyer.areas_of_law.forEach(area => {
          const areaName = area.area_name || 'Unknown';
          if (!areaMap[areaName]) {
            areaMap[areaName] = {
              area: areaName,
              count: 0,
              percentage: 0
            };
          }
          areaMap[areaName].count++;
        });
      }
    });

    const totalWithAreas = lawyers.filter(l => l.areas_of_law && l.areas_of_law.length > 0).length;
    Object.keys(areaMap).forEach(key => {
      areaMap[key].percentage = ((areaMap[key].count / totalWithAreas) * 100).toFixed(2);
    });

    const data = {
      title: 'Areas of Law Coverage Report',
      generatedDate: new Date().toLocaleDateString(),
      details: Object.values(areaMap).sort((a, b) => b.count - a.count)
    };

    setReportData(data);
  };

  const generateLicenseReport = () => {
    const data = {
      title: 'License Status Report',
      generatedDate: new Date().toLocaleDateString(),
      summary: {
        active: lawyers.filter(l => l.license_status === 'ACTIVE').length,
        inactive: lawyers.filter(l => l.license_status === 'INACTIVE').length,
        total: lawyers.length
      },
      details: lawyers.map(l => ({
        name: l.name,
        provider_type: l.provider_type,
        license_status: l.license_status,
        verified: l.verified,
        email: l.email,
        phone: l.phone
      }))
    };

    setReportData(data);
  };

  const generateProviderTypeReport = () => {
    const typeMap = {};
    lawyers.forEach(lawyer => {
      const type = lawyer.provider_type || 'Unknown';
      if (!typeMap[type]) {
        typeMap[type] = {
          type,
          count: 0,
          active: 0,
          verified: 0
        };
      }
      typeMap[type].count++;
      if (lawyer.license_status === 'ACTIVE') typeMap[type].active++;
      if (lawyer.verified) typeMap[type].verified++;
    });

    const data = {
      title: 'Provider Type Distribution Report',
      generatedDate: new Date().toLocaleDateString(),
      details: Object.values(typeMap).sort((a, b) => b.count - a.count)
    };

    setReportData(data);
  };

  const handleGenerateReport = () => {
    setGenerating(true);
    setTimeout(() => {
      switch (reportType) {
        case 'overview':
          generateOverviewReport();
          break;
        case 'region':
          generateRegionReport();
          break;
        case 'law-coverage':
          generateLawCoverageReport();
          break;
        case 'license':
          generateLicenseReport();
          break;
        case 'provider-type':
          generateProviderTypeReport();
          break;
        default:
          toast.error('Invalid report type');
      }
      setGenerating(false);
      toast.success('Report generated successfully');
    }, 500);
  };

  const exportToCSV = () => {
    if (!reportData) {
      toast.error('Please generate a report first');
      return;
    }

    let csvContent = 'data:text/csv;charset=utf-8,';
    csvContent += `${reportData.title}\n`;
    csvContent += `Generated: ${reportData.generatedDate}\n\n`;

    if (reportData.summary) {
      csvContent += 'SUMMARY\n';
      Object.entries(reportData.summary).forEach(([key, value]) => {
        csvContent += `${key},${value}\n`;
      });
      csvContent += '\n';
    }

    if (reportData.details && Array.isArray(reportData.details)) {
      const headers = Object.keys(reportData.details[0]);
      csvContent += headers.join(',') + '\n';
      reportData.details.forEach(row => {
        const values = headers.map(h => {
          const val = row[h];
          return typeof val === 'string' && val.includes(',') ? `"${val}"` : val;
        });
        csvContent += values.join(',') + '\n';
      });
    }

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `${reportData.title.replace(/\s+/g, '_')}_${new Date().getTime()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    toast.success('Report exported to CSV');
  };

  const exportToJSON = () => {
    if (!reportData) {
      toast.error('Please generate a report first');
      return;
    }

    const dataStr = JSON.stringify(reportData, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${reportData.title.replace(/\s+/g, '_')}_${new Date().getTime()}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    toast.success('Report exported to JSON');
  };

  const printReport = () => {
    if (!reportData) {
      toast.error('Please generate a report first');
      return;
    }

    const printWindow = window.open('', '', 'height=600,width=800');
    printWindow.document.write(`
      <html>
        <head>
          <title>${reportData.title}</title>
          <style>
            body { font-family: Arial, sans-serif; margin: 20px; }
            h1 { color: #2c3e50; border-bottom: 2px solid #3498db; padding-bottom: 10px; }
            h2 { color: #34495e; margin-top: 20px; }
            table { width: 100%; border-collapse: collapse; margin-top: 10px; }
            th, td { border: 1px solid #ddd; padding: 12px; text-align: left; }
            th { background-color: #3498db; color: white; }
            tr:nth-child(even) { background-color: #f9f9f9; }
            .summary { background-color: #ecf0f1; padding: 15px; border-radius: 5px; margin: 10px 0; }
          </style>
        </head>
        <body>
          <h1>${reportData.title}</h1>
          <p><strong>Generated:</strong> ${reportData.generatedDate}</p>
    `);

    if (reportData.summary) {
      printWindow.document.write('<h2>Summary</h2><div class="summary">');
      Object.entries(reportData.summary).forEach(([key, value]) => {
        printWindow.document.write(`<p><strong>${key}:</strong> ${value}</p>`);
      });
      printWindow.document.write('</div>');
    }

    if (reportData.details && Array.isArray(reportData.details)) {
      printWindow.document.write('<h2>Details</h2><table><thead><tr>');
      const headers = Object.keys(reportData.details[0]);
      headers.forEach(h => {
        printWindow.document.write(`<th>${h.replace(/_/g, ' ').toUpperCase()}</th>`);
      });
      printWindow.document.write('</tr></thead><tbody>');
      
      reportData.details.forEach(row => {
        printWindow.document.write('<tr>');
        headers.forEach(h => {
          printWindow.document.write(`<td>${row[h]}</td>`);
        });
        printWindow.document.write('</tr>');
      });
      printWindow.document.write('</tbody></table>');
    }

    printWindow.document.write('</body></html>');
    printWindow.document.close();
    printWindow.print();
  };

  if (loading) {
    return <div className="loading">Loading report data...</div>;
  }

  return (
    <div className="admin-reports">
      <div className="page-header">
        <h1>Reports & Data Export</h1>
      </div>

      {/* Report Generation Section */}
      <div className="report-generator">
        <h2>Generate Report</h2>
        <div className="generator-grid">
          <div className="generator-section">
            <label>Select Report Type:</label>
            <select 
              value={reportType} 
              onChange={(e) => setReportType(e.target.value)}
              className="report-select"
            >
              <option value="overview">System Overview</option>
              <option value="region">Lawyers per Region</option>
              <option value="law-coverage">Areas of Law Coverage</option>
              <option value="license">License Status</option>
              <option value="provider-type">Provider Type Distribution</option>
            </select>
          </div>

          <button 
            onClick={handleGenerateReport}
            disabled={generating}
            className="btn btn-primary btn-generate"
          >
            {generating ? 'Generating...' : 'Generate Report'}
          </button>
        </div>
      </div>

      {/* Report Display */}
      {reportData && (
        <div className="report-display">
          <div className="report-header">
            <h2>{reportData.title}</h2>
            <p className="report-date">Generated: {reportData.generatedDate}</p>
          </div>

          {reportData.summary && (
            <div className="report-summary">
              <h3>Summary</h3>
              <div className="summary-cards">
                {Object.entries(reportData.summary).map(([key, value]) => (
                  <div key={key} className="summary-card">
                    <span className="summary-label">{key.replace(/_/g, ' ')}</span>
                    <span className="summary-value">{value}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {reportData.details && Array.isArray(reportData.details) && reportData.details.length > 0 && (
            <div className="report-details">
              <h3>Details</h3>
              <div className="table-container">
                <table className="report-table">
                  <thead>
                    <tr>
                      {Object.keys(reportData.details[0]).map(key => (
                        <th key={key}>{key.replace(/_/g, ' ').toUpperCase()}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {reportData.details.map((row, idx) => (
                      <tr key={idx}>
                        {Object.values(row).map((val, i) => (
                          <td key={i}>{val}</td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Export Options */}
          <div className="export-actions">
            <h3>Export Report</h3>
            <div className="export-buttons">
              <button onClick={exportToCSV} className="btn btn-info">
                📥 Export as CSV
              </button>
              <button onClick={exportToJSON} className="btn btn-info">
                📥 Export as JSON
              </button>
              <button onClick={printReport} className="btn btn-warning">
                🖨️ Print Report
              </button>
            </div>
          </div>
        </div>
      )}

      {!reportData && !loading && (
        <div className="no-report">
          <p>Select a report type and click "Generate Report" to view data.</p>
        </div>
      )}
    </div>
  );
}

export default AdminReports;
