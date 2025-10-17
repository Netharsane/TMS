//Progress - ManageCompletedTraining (Issue Survey) -email
import React, { useState, useEffect } from "react";
import { useLocation } from "react-router-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faFaceFrown, faFaceSmile, faFaceAngry, faFaceLaugh, faFaceMeh } from "@fortawesome/free-solid-svg-icons";
import { Select, MenuItem, Box, FormControl, InputLabel, SelectChangeEvent } from "@mui/material";
import { styled } from "@mui/system";
import { submitFeedback } from "../Services/api";

type Language = 'English' | 'Tamil' | 'Sinhala';

const LanguageSelectContainer = styled(Box)({
    position: 'absolute',
    top: '10px',
    right: '10px',
    display: 'flex',
    alignItems: 'center',
});

const CustomSelect = styled(Select)({
    backgroundColor: '#fff',
    borderRadius: '10px',
    boxShadow: '0 2px 4px rgba(0, 0, 0, 0.2)',
    marginLeft: '10px',
    '& .MuiSelect-select': {
        padding: '8px 10px',
    },
});

const FeedbackForm = () => {
    const location = useLocation();
    const queryParams = new URLSearchParams(location.search);
    const trainingId = parseInt(queryParams.get("trainingId") || "0");
    const candidateId = parseInt(queryParams.get("candidateId") || "0");
    const [selectedLanguage, setSelectedLanguage] = useState<Language>('English'); 
    
    const [rating, setRating] = useState(4);
    const [trainerFeedback, setTrainerFeedback] = useState('');
    const [trainingFeedback, setTrainingFeedback] = useState('');
    const [trainingUsefulnessFeedback, setTrainingUsefulnessFeedback] = useState('');
    const [trainingFacilitiesFeedback, setTrainingFacilitiesFeedback] = useState('');
    const [additionalFeedback, setAdditionalFeedback] = useState('');
    
    useEffect(() => {
        return () => {
            if (window.google && window.google.translate) {
                const googleTranslateElement = document.querySelector('#google_translate_element');
                if (googleTranslateElement) {
                    const selectElement = googleTranslateElement.querySelector('select');
                    if (selectElement) {
                        selectElement.value = 'en'; 
                        const changeEvent = new Event('change', { bubbles: true });
                        selectElement.dispatchEvent(changeEvent);
                    }
                }
            }
        };
    }, []);

    const handleLanguageChange = (event: SelectChangeEvent<unknown>) => {
        const value = event.target.value as Language;
        setSelectedLanguage(value);

        if (window.google && window.google.translate) {
            const googleTranslateElement = document.querySelector('#google_translate_element');
            if (googleTranslateElement) {
                const selectElement = googleTranslateElement.querySelector('select');
                if (selectElement) {
                    selectElement.value = value === 'Tamil' ? 'ta' : value === 'Sinhala' ? 'si' : 'en';
                    const changeEvent = new Event('change', { bubbles: true });
                    selectElement.dispatchEvent(changeEvent);
                }
            }
        }
    };

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();

        const feedbackData = {
          Rating: rating,
          TrainerFeedback: trainerFeedback,
          TrainingFeedback: trainingFeedback,
          TrainingUsefulnessFeedback: trainingUsefulnessFeedback,
          TrainingFacilitiesFeedback: trainingFacilitiesFeedback,
          AdditionalFeedback: additionalFeedback,
        };
    
        try {    
            const result = await submitFeedback(trainingId, candidateId, feedbackData);
    
          if (result && result.Message) {
            alert(result.Message);
          } else {
            alert('Feedback submitted successfully.');
          }
        } catch (error) {
          console.error("Error submitting feedback:", error);
          alert("Failed to submit feedback. Please try again later.");
        }
    };
    
    const faceIcons = [
        { icon: faFaceAngry, rating: 1 },
        { icon: faFaceFrown, rating: 2 },
        { icon: faFaceMeh, rating: 3 },
        { icon: faFaceSmile, rating: 4 },
        { icon: faFaceLaugh, rating: 5 },
    ];

    return (
        <div className="relative max-w-md mx-auto mt-10 p-8 bg-slate-50 shadow rounded-lg border-2">
            <LanguageSelectContainer className="mt-1 mb-1">
                <FormControl variant="outlined" size="small">
                    <InputLabel className="ml-3">Language</InputLabel>
                    <CustomSelect
                        value={selectedLanguage}
                        onChange={handleLanguageChange}
                        label="Language"
                    >
                        <MenuItem value="English">English</MenuItem>
                        <MenuItem value="Tamil">Tamil</MenuItem>
                        <MenuItem value="Sinhala">Sinhala</MenuItem>
                    </CustomSelect>
                </FormControl>
            </LanguageSelectContainer>

            <h2 className="text-2xl font-bold mb-1 mt-5 text-center">Session Feedback for</h2>
            <h1 className="text-lg font-semibold mb-3 text-center">Training ID: {trainingId}</h1>
            <p className="mb-4 text-center text-gray-700">
                Thank you for participating in this training session! We value your feedback and would appreciate your honest thoughts about your experience. Please take a few minutes to complete this survey so we can continue to improve our training program.
            </p>
            <p className="mb-4 text-center font-medium">Please rate your experience below</p>
            <div className="flex justify-center mb-6">
                {faceIcons.map((face, index) => (
                    <button
                        key={index}
                        onClick={() => setRating(face.rating)}
                        className={`text-4xl mx-2 ${
                            face.rating === rating ? "text-CustomYellow" : "text-gray-300"
                        } hover:text-CustomYellow`}
                    >
                        <FontAwesomeIcon icon={face.icon} />
                    </button>
                ))}
            </div>

            {/* Feedback Form */}
            <form onSubmit={handleSubmit}>
                <div className="mb-6">
                    <label className="block text-gray-700 mb-2">Q1: Is Your Trainer Good?</label>
                    <div className="flex justify-between">
                        {['Bad', 'Average', 'Good', 'Very Good'].map((level) => (
                            <button
                                key={level}
                                type="button"
                                onClick={() => setTrainerFeedback(level)}
                                className={`py-2 px-4 border rounded-full ${
                                    trainerFeedback === level ? 'border-CustomYellow' : 'border-gray-400'
                                }`}
                            >
                                {level}
                            </button>
                        ))}
                    </div>
                </div>
                <div className="mb-7">
                    <label className="block text-gray-700 mb-2">Q2: Is Your Training Good?</label>
                    <div className="flex justify-between">
                        {['Bad', 'Average', 'Good', 'Very Good'].map((level) => (
                            <button
                                key={level}
                                type="button"
                                onClick={() => setTrainingFeedback(level)}
                                className={`py-2 px-4 border rounded-full ${
                                    trainingFeedback === level ? 'border-CustomYellow' : 'border-gray-400'
                                }`}
                            >
                                {level}
                            </button>
                        ))}
                    </div>
                </div>
                <div className="mb-7">
                    <label className="block text-gray-700 mb-2">Q3: How useful was the training content in helping you achieve your learning objectives?</label>
                    <div className="flex justify-between">
                        {['Bad', 'Average', 'Good', 'Very Good'].map((level) => (
                            <button
                                key={level}
                                type="button"
                                onClick={() => setTrainingUsefulnessFeedback(level)}
                                className={`py-2 px-4 border rounded-full ${
                                    trainingUsefulnessFeedback === level ? 'border-CustomYellow' : 'border-gray-400'
                                }`}
                            >
                                {level}
                            </button>
                        ))}
                    </div>
                </div>
                <div className="mb-7">
                    <label className="block text-gray-700 mb-2">Q4: How would you rate the training facilities?</label>
                    <div className="flex justify-between">
                        {['Bad', 'Average', 'Good', 'Very Good'].map((level) => (
                            <button
                                key={level}
                                type="button"
                                onClick={() => setTrainingFacilitiesFeedback(level)}
                                className={`py-2 px-4 border rounded-full ${
                                    trainingFacilitiesFeedback === level ? 'border-CustomYellow' : 'border-gray-400'
                                }`}
                            >
                                {level}
                            </button>
                        ))}
                    </div>
                </div>
                <div className="mb-6">
                    <label className="block text-gray-700 mb-2">Additional Feedback</label>
                    <textarea
                        value={additionalFeedback}
                        onChange={(e) => setAdditionalFeedback(e.target.value)}
                        className="w-full p-2 border rounded-md"
                        placeholder="Your Feedback"
                    />
                </div>
                <div className="flex justify-center">
                    <button type="submit" className="w-2/6 py-2 px-4 bg-CustomYellow text-white rounded-md">
                        Submit
                    </button>
                </div>
            </form>
        </div>
    );
};

export default FeedbackForm;