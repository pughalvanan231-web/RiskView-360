import React from 'react';
import Highcharts from 'highcharts';
import HighchartsReact from 'highcharts-react-official';
import highcharts3d from 'highcharts/highcharts-3d';

// Initialize the 3D module
if (typeof Highcharts === 'object') {
  if (typeof highcharts3d === 'function') {
    highcharts3d(Highcharts);
  } else if (highcharts3d && typeof (highcharts3d as any).default === 'function') {
    (highcharts3d as any).default(Highcharts);
  }
}

interface Highcharts3DPieProps {
  data: { name: string; y: number }[];
  colors: string[];
}

export default function Highcharts3DPie({ data, colors }: Highcharts3DPieProps) {
  // Explode the largest slice for emphasis
  const maxVal = Math.max(...data.map(d => d.y));
  const seriesData = data.map(d => ({
    ...d,
    sliced: d.y === maxVal,
    selected: d.y === maxVal
  }));

  const options: Highcharts.Options = {
    chart: {
      type: 'pie',
      backgroundColor: 'transparent',
      margin: [20, 20, 20, 20],
      spacing: [0, 0, 0, 0],
      options3d: {
        enabled: true,
        alpha: 45,
        beta: 0
      }
    },
    accessibility: {
      enabled: false
    },
    title: {
      text: undefined
    },
    tooltip: {
      pointFormat: '{series.name}: <b>{point.percentage:.1f}%</b>',
      backgroundColor: 'var(--bg-dark-950)',
      style: {
        color: '#fff'
      }
    },
    plotOptions: {
      pie: {
        size: '80%',
        center: ['50%', '50%'],
        allowPointSelect: true,
        cursor: 'pointer',
        depth: 35,
        dataLabels: {
          enabled: true,
          format: '{point.name}',
          color: '#ffffff',
          distance: 15,
          style: {
            textOutline: 'none',
            fontWeight: 'normal',
            fontSize: '11px'
          },
          connectorColor: 'rgba(255,255,255,0.3)'
        },
        colors: colors,
        borderWidth: 0
      }
    },
    series: [{
      type: 'pie',
      name: 'Share',
      data: seriesData
    }],
    credits: {
      enabled: false
    }
  };

  return (
    <HighchartsReact
      highcharts={Highcharts}
      options={options}
    />
  );
}
