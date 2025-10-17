// types.ts
export interface Candidate {
    id: string;
    name: string;
    // Add other properties if needed
  }
  
  export interface TrainingDetails {
    id: string;
    name: string;
    // Add other properties if needed
  }
  
  export interface TrainingResponse {
    trainingDetails: TrainingDetails;
    candidates: Candidate[];
  }
  