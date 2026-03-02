import React, { useEffect, useState } from 'react';
import { Bar, Doughnut } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  ArcElement,
  Tooltip,
  Legend,
  Title,
} from 'chart.js';
import ChartDataLabels from 'chartjs-plugin-datalabels';
import API_BASE_URL from '../config/api';

// =========================
// REGISTER CHART.JS MODULES
// =========================
ChartJS.register(
  CategoryScale, 
  LinearScale, 
  BarElement, 
  ArcElement, 
  Tooltip, 
  Legend, 
  Title, 
  ChartDataLabels
);

export default function ChartSection() {
  const [chartData, setChartData] = useState({
    barLabels: [],
    barValues: [],
    passed: 0,
    failed: 0,
    total: 0,
  });

  // helpers
  const normalizeStatus = (status) => {
    if (status === 'PASSED') return 'PASSED';
    if (status === 'FAILED' || status === 'BROKEN') return 'FAILED'; // broken juga dihitung (dimasukkin failed)
    return status;
  };

  // GROUP TESTCASE BASED ON DURATION (PER SECOND)
  const formatDurationBucket = (ms) => {
    const sec = Math.floor(ms / 1000);
    return sec >= 10 ? '10s+' : `${sec || 1}s`;
  };

  useEffect(() => {
    const fetchChartData = async () => {
      try {
        const res = await fetch(`${API_BASE_URL}/api/grouped-testcases`, { credentials: 'include' }); // include, kirim cookie token ke auth
        const data = await res.json();

        const durationBuckets = {};

        let passedCount = 0;
        let failedCount = 0;

        // LOOP semua suite -> semua testcase
        data.forEach(suite => {
          suite.testCases.forEach(tc => {
            const status = normalizeStatus(tc.status);

            // hitung total passed/failed
            if (status === 'PASSED') passedCount++;
            if (status === 'FAILED') failedCount++;

            const bucket = formatDurationBucket(tc.durationMs);
            durationBuckets[bucket] = (durationBuckets[bucket] || 0) + 1; 
          });
        });

        // sorting duration buckets
        const sortDuration = Object.entries(durationBuckets).sort((a, b) => {
          const getValue = (label) => {
            if (label === '10s+') return 10;
            return parseInt(label.replace('s', ''));
          };

          return getValue(a[0]) - getValue(b[0]); // ascending
        });

        const barLabels = sortDuration.map(([label]) => label);
        const barValues = sortDuration.map(([, value]) => value);

        setChartData({
          barLabels,
          barValues,
          passed: passedCount,
          failed: failedCount,
          total: passedCount + failedCount, 
        });
      } catch (err) {
        console.error(err);
      }
    };

    fetchChartData();
  }, []);

  // BAR CHART DATA AND OPTIONS (durasi)
  const barData = {
    labels: chartData.barLabels,
    datasets: [
      {
        label: 'Test Cases',
        data: chartData.barValues, 
        backgroundColor: '#4285F4',
        borderRadius: 6,
      },
    ],
  };

  const barOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      title: { display: false },
      datalabels: {
        anchor: 'end',
        align: 'top',
        color: '#666',
        font: { weight: 'bold', size: 10 },
      },
    },
    scales: {
      x: { 
        grid: { display: false },
        ticks: { font: { size: 11 } }
      },
      y: {
        beginAtZero: true,
        grid: { color: '#eee' },
        title: { display: true, text: 'Test Cases', color: '#777', font: { size: 12 } },
        ticks: { font: { size: 11 } }
      },
    },
  };

  // DOUGHNUT CHART DATA AND OPTIONS
  const donutData = {
    labels: ['Failed', 'Passed'],
    datasets: [
      {
        data: [chartData.failed, chartData.passed],
        backgroundColor: ['#E01B22', '#00A63E'],
        borderWidth: 0,
        cutout: '70%',
      },
    ],
  };

  const donutOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      title: { display: false },
      datalabels: {
        color: '#fff',
        font: { weight: 'bold', size: 12 },
        formatter: (value, ctx) => {
          const total = ctx.chart.data.datasets[0].data.reduce((a, b) => a + b, 0);
          return total === 0 ? '0%' : Math.round((value / total) * 100) + '%';
        },
      },
    },
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mt-4">
      {/* Bar Chart Card */}
      <div className="bg-white rounded-2xl shadow-[0_2px_7px_-3px_rgba(0,0,0,0.15)] p-6">
        <h4 className="font-semibold text-lg mb-4">Test Summary by Duration</h4>
        <div className="h-[300px]">
          <Bar data={barData} options={barOptions} />
        </div>
      </div>

      {/* Doughnut Chart Card */}
      <div className="bg-white rounded-2xl shadow-[0_2px_7px_-3px_rgba(0,0,0,0.15)] p-6">
        <h4 className="font-semibold text-lg mb-4">Test Distribution</h4>
        <div className="h-[300px] flex flex-col items-center justify-center">
          <div className="w-full max-w-[250px] h-[250px] relative">
            <Doughnut data={donutData} options={donutOptions} />
            <div className="absolute inset-0 flex items-center justify-center">
              <span className="text-4xl font-semibold">{chartData.total}</span>
            </div>
          </div>
          <div className="flex gap-6 mt-6">
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-sm bg-[#00A63E]"></span>
              <span className="text-sm text-gray-600">Passed</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-sm bg-[#E01B22]"></span>
              <span className="text-sm text-gray-600">Failed</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
