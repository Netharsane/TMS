// Admin Dashboard
import React, { useState, useEffect, useCallback } from 'react';
import { Paper, Typography, Box } from '@mui/material';
import { People as PeopleIcon } from '@mui/icons-material';

interface TrainerCountProps {
  count: number;
}

const commonStyles = {
  padding: 1,
  textAlign: 'center',
  borderRadius: 10,
  color: '#333',
  boxShadow: '0 6px 12px rgba(0, 0, 0, 0.1)',
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  justifyContent: 'center',
  border: '1px solid #ddd',
  cursor: 'pointer',
  transition: 'transform 0.3s',
  '&:hover': {
    transform: 'scale(1.05)',
  },
};

const TrainerCount: React.FC<TrainerCountProps> = ({ count }) => {
  const [displayedCount, setDisplayedCount] = useState(0);
  const [isAnimating, setIsAnimating] = useState(false);

  const animateCount = useCallback(() => {
    let start = 0;
    const duration = 1000;
    const updateFrequency = 20;
    const totalSteps = Math.ceil(duration / updateFrequency);
    const increment = Math.ceil(count / totalSteps);

    setIsAnimating(true);

    const intervalId = setInterval(() => {
      start += increment;
      if (start >= count) {
        start = count;
        clearInterval(intervalId);
        setIsAnimating(false);
      }

      setDisplayedCount(start);
    }, updateFrequency);

    return () => clearInterval(intervalId);
  }, [count]);

  useEffect(() => {
    animateCount();
  }, [count, animateCount]);

  const handleClick = () => {
    animateCount();
  };

  return (
    <Paper
      elevation={5}
      sx={{
        ...commonStyles,
        background: 'linear-gradient(135deg, #fff5ee, #ee82ee)',
        width: { xs: '100%', sm: '80%', md: '80%', lg: '100%' },
        padding: { xs: 3, sm: 2, md: 1 },
        margin: '0 auto',
      }}
      onClick={handleClick} 
    >
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          borderRadius: '50%',
          width: { xs: 40, sm: 30, md: 40 },
          height: { xs: 40, sm: 30, md: 40 },
          backgroundColor: '#db7093',
          marginBottom: 2,
          boxShadow: '0 4px 8px rgba(0, 0, 0, 0.2)',
        }}
      >
         <PeopleIcon sx={{ fontSize: { xs: 30, sm: 25, md: 35 }, color: '#fff' }} /> {/* Responsive icon size */}
         </Box>
         <Typography variant="h6" sx={{ fontSize:{xs: '1.2rem', sm: '1.2rem', md: '1.5rem'},  mb: 1, fontWeight: 'bold' }}>        Trainer Count
      </Typography>
      <Typography
        variant="h5"
        sx={{
          fontWeight: 'bold',
          transition: '0.6s',
          fontSize: isAnimating ? { xs: '2rem', sm: '2rem', md: '2.5rem' } : { xs: '1.5rem', sm: '1.5rem', md: '1.8rem' },          
          color: isAnimating ? '#db7093' : '#000000',
          '&:hover': { 
            fontSize: { xs: '1.5rem', sm: '2rem', md: '2.5rem' }, 
            color: '#db7093', 
            transform: 'scale(1.05)' },
        }}
      >
        {displayedCount}
      </Typography>
    </Paper>
  );
};

export default TrainerCount;
