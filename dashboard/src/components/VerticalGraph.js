import React from "react";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
} from "chart.js";
import { Bar } from "react-chartjs-2";

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend
);

export const options = {
  responsive: true,
  plugins: {
    legend: {
      position: "top",
      labels: {
        color: "#231815",
      },
    },
    title: {
      display: true,
      text: "Holdings",
      color: "#231815",
    },
  },
  scales: {
    x: {
      ticks: {
        color: "#4A2E27",
      },
      grid: {
        color: "rgba(74, 46, 39, 0.08)",
      },
    },
    y: {
      ticks: {
        color: "#4A2E27",
      },
      grid: {
        color: "rgba(74, 46, 39, 0.12)",
      },
    },
  },
};

export function VerticalGraph({ data }) {
  return <Bar options={options} data={data} />;
}
