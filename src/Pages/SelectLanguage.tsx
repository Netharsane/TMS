import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Box, Typography, Button, MenuItem, Select, FormControl, InputLabel, SelectChangeEvent } from '@mui/material';
import { styled } from '@mui/system';
import { FaSun } from 'react-icons/fa';
import { BsFillMoonStarsFill } from "react-icons/bs";

type Language = 'English' | 'Tamil' | 'Sinhala';

const Container = styled(Box)<{ isDarkMode: boolean }>(({ isDarkMode }) => ({
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  justifyContent: 'center',
  height: '100vh',
  padding: '40px',
  background: isDarkMode
    ? 'linear-gradient(to right, #333333, #444444)'
    : 'linear-gradient(to right, #f8f9fa, #e9ecef)',
}));

const Content = styled(Box)({
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  justifyContent: 'center',
  flexGrow: 1,
  textAlign: 'center',
});

const Title = styled(Typography)<{ isDarkMode: boolean }>(({ isDarkMode }) => ({
  marginBottom: '50px',
  fontWeight: 'bold',
  color: isDarkMode ? '#ffffff' : '#000000',
}));

const CustomSelect = styled(Select)<{ isDarkMode: boolean }>(({ isDarkMode }) => ({
  backgroundColor: isDarkMode ? '#555555' : '#ffffff',
  color: isDarkMode ? '#ffffff' : '#000000',
  borderRadius: '15px',
  boxShadow: '0 2px 4px rgba(0, 0, 0, 0.2)',
  width: '100%',
  maxWidth: '500px',
}));

const CustomButton = styled(Button)<{ isDarkMode: boolean }>(({ isDarkMode }) => ({
  marginTop: '20px',
  padding: '10px 20px',
  fontWeight: 'bold',
  backgroundColor: isDarkMode ? '#FFDD57' : '#FFDD57',
  color: isDarkMode ? '#333333' : '#333333',
  '&:hover': {
    backgroundColor: isDarkMode ? '#F8C538' : '#F8C538',
  },
}));

const SelectLanguage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [selectedLanguage, setSelectedLanguage] = useState<Language | ''>('');
  const [isDarkMode, setIsDarkMode] = useState(false);
  const navigate = useNavigate();

  const handleLanguageChange = (event: SelectChangeEvent<unknown>) => {
    const value = event.target.value as Language;
    if (['English', 'Tamil', 'Sinhala'].includes(value)) {
      setSelectedLanguage(value);
    }
  };

  const handleAttemptQuiz = () => {
    if (selectedLanguage) {
      const googleTranslateElement = document.querySelector('#google_translate_element');
      if (googleTranslateElement) {
        const selectElement = googleTranslateElement.querySelector('select');
        if (selectElement) {
          selectElement.value =
            selectedLanguage === 'Tamil'
              ? 'ta'
              : selectedLanguage === 'Sinhala'
              ? 'si'
              : 'en';
          const changeEvent = new Event('change', { bubbles: true });
          selectElement.dispatchEvent(changeEvent);
        }
      }

      navigate(`/questions/${id}/${selectedLanguage}`);
    } else {
      console.log('Please select a language before attempting the quiz.');
    }
  };

  return (
    <Container isDarkMode={isDarkMode}>
      <div className="absolute top-5 right-12 mb-5">
        <button
          onClick={() => setIsDarkMode(!isDarkMode)}
          className="p-2 rounded-full border border-gray-300 hover:bg-slate-300"
        >
          {isDarkMode ? (
            <BsFillMoonStarsFill className="w-7 h-7 text-white" />
          ) : (
            <FaSun className="w-7 h-7 text-yellow-500" />
          )}
        </button>
      </div>
      <Content>
        <Title variant="h4" isDarkMode={isDarkMode}>
          Select Language for Assessment {id}
        </Title>
        <FormControl fullWidth sx={{ maxWidth: '300px', marginBottom: '20px' }}>
          <InputLabel style={{ color: isDarkMode ? '#f1f5f9' : '#0f172a' }}>
            Select Language
          </InputLabel>
          <CustomSelect
            value={selectedLanguage}
            onChange={handleLanguageChange}
            label="Select Language"
            isDarkMode={isDarkMode}
          >
            <MenuItem value="English">English</MenuItem>
            <MenuItem value="Tamil">Tamil</MenuItem>
            <MenuItem value="Sinhala">Sinhala</MenuItem>
          </CustomSelect>
        </FormControl>
      </Content>
      <CustomButton variant="contained" onClick={handleAttemptQuiz} isDarkMode={isDarkMode}>
        Load Quiz Now
      </CustomButton>
    </Container>
  );
};

export default SelectLanguage;
