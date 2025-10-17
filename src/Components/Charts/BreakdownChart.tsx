// Milestones (View Breakdown) - Breakdown
import React, { useEffect, useState } from "react";
import { Line } from "react-chartjs-2";
import { getMilestones } from "../../Services/api";
import { Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend, ChartOptions, } from "chart.js";
ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend);
import LoadingSpinner from "../LoadingSpinner";

interface Milestone {
  milestonename: string;
  achieved: number;
  total: number;
}

const BreakdownChart: React.FC<{ projectName: string; candidateId: number; isDarkMode: boolean }> = ({ projectName, candidateId, isDarkMode }) => {
  const [milestoneData, setMilestoneData] = useState<Milestone[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        console.log("Fetching milestones for:", projectName, candidateId);
        const data = await getMilestones(projectName, candidateId);
        console.log("Milestone Data:", data);
        setMilestoneData(data);
      } catch (error) {
        console.error("Error fetching milestone data:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [projectName, candidateId]);

  if (loading) return <p>Loading milestone data...</p>;

  if (milestoneData.length === 0) return <p>No milestone data available.</p>;

  const labels = milestoneData.map((m) => m.milestonename);
  const achievedData = milestoneData.map((m) => m.achieved);
  const totalData = milestoneData.map((m) => m.total);

  const chartData = {
    labels,
    datasets: [
      {
        label: "Achieved",
        data: achievedData,
        fill: true,
        borderColor: "green",
        backgroundColor: "rgba(0, 255, 0, 0.2)",
        borderWidth: 2,
        pointRadius: 4,
        pointHoverRadius: 7,
      },
      {
        label: "Target",
        data: totalData,
        fill: true,
        borderColor: "red",
        backgroundColor: "rgba(161, 9, 9, 0.2)",
        borderWidth: 2,
        pointRadius: 4,
        pointHoverRadius: 7,
      },
    ],
  };

  const options: ChartOptions<"line"> = {
    responsive: true,
    plugins: {
      legend: {
        display: true,
        position: "top",
        labels: {
          boxWidth:20,
          padding:15,
        },
      },
    },
    scales: {
      x: {
        title: {
          display: true,
          text: 'Milestones',
          font: {
            size: window.innerWidth < 768 ? 10 : 16,
            family: 'Arial',
            weight: 'bold' as 'bold',
          },
          color: isDarkMode ? '#f5fffa' : '#696969',
          padding: window.innerWidth < 768 ? 1 : 15,
        },
        ticks: {
          font: {
            size: window.innerWidth < 768 ? 6 : 13,
            family: 'Arial',
          },
          color: isDarkMode ? '#ccc' : '#666',
          padding: window.innerWidth < 768 ? 0 : 5,
          autoSkip: false, 
          maxRotation: 45, 
          minRotation: 45,
          callback: function (_, index) {
            const label = labels[index] || "";
            return label.length > 20 ? label.substring(0, 10) + "..." : label;
          },
          
        },
        grid: {
          color: 'rgba(84, 75, 75, 0.1)',
        },
      },
      
      y: {
        beginAtZero: true,
        title: {
          display: true,
          text: 'Milestone values',
          font: {
            size: window.innerWidth < 768 ? 10 : 16,
            family: 'Arial',
            weight: 'bold' as 'bold',
          },
          color: isDarkMode ? '#f5fffa' : '#696969',
          padding: window.innerWidth < 768 ? 5 : 25,
        },
        grid: {
          color: 'rgba(84, 75, 75, 0.1)', 
        },
      },
    },
  };

  return (
    <div
      className={` ${isDarkMode ? 'bg-slate-900' : 'bg-slate-100'} rounded-3xl border-4 border-gray-300 shadow-lg p-4 mx-auto my-6 items-center justify-center`}
      style={{
        maxWidth: "100%",
        overflow: "hidden",
      }}
    >
      {loading ? (
        <LoadingSpinner />
      ) : (
        <Line data={chartData} options={options} />
      )}
    </div>
  );
};

export default BreakdownChart;
