// Candidates - AVO 
import { useLocation, useParams } from "react-router-dom";
import { getCandidateById, updateCandidateCode } from "../Services/api";
import { useEffect, useState } from "react";
import Button from "../Components/Button";

interface Detail {
  label: string;
  value: string;
}

const AVOCandidate: React.FC = () => {
  const location = useLocation();
  const { candidateId: stateCandidateId, name: stateName } = location.state || {};
  const { CandidateID } = useParams<{ CandidateID: string }>();
  const [candidateDetails, setCandidateDetails] = useState<Detail[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [showModal, setShowModal] = useState<boolean>(false);
  const [code, setCode] = useState<string>("");

  useEffect(() => {
    const fetchCandidateDetails = async () => {
      const id = CandidateID || stateCandidateId;

      if (!id) {
        setError("Candidate ID is missing.");
        setLoading(false);
        return;
      }

      try {
        const response = await getCandidateById(id);

        if (response.Status === "Success" && response.candidateDetails) {
          const desiredOrder = ["CandidateID","Name",  "NIC", "Status", "Mobile", "Email", "AVO", "AppointmentDate","Zone", "Region", "Branch", "Channel"];

          const details: Detail[] = desiredOrder.map((key) => ({
            label: key,
            value: response.candidateDetails[key] ?? "N/A",
          }));

          setCandidateDetails(details);
        } else {
          setError("Candidate not found.");
        }
      } catch (err) {
        setError("Error fetching candidate details. Please try again later.");
      } finally {
        setLoading(false);
      }
    };

    fetchCandidateDetails();
  }, [CandidateID, stateCandidateId]);

  const candidateName =
    stateName || candidateDetails.find((d) => d.label.toLowerCase() === "name")?.value || "Candidate";

  return (
    <div className="p-20 md:p-10 bg-yellow-50 dark:bg-yellow-900 min-h-screen flex justify-center items-center">
      {loading ? (
        <p className="text-center text-gray-600">Loading candidate details...</p>
      ) : error ? (
        <p className="text-center text-red-500">{error}</p>
      ) : (
        <>
          <div className="mt-8 p-6 bg-yellow-100 dark:bg-yellow-800 w-1/2 text-yellow-600 dark:text-yellow-200 border-l-4 border-yellow-500 shadow-md rounded-lg">
            <h2 className="text-xl font-bold text-center mt-5">
              🎉 Candidate Completion Notification! 🎉
            </h2>
            <div className="flex justify-center mt-2">
              <div className="mt-5 mb-5 border-yellow-400 border-l-4 shadow-md bg-amber-100 grid grid-cols-2 gap-x-10 gap-y-3 dark:bg-gray-900 p-8 rounded-lg shadow-md">
                {candidateDetails.map((detail) => (
                  <div key={detail.label} className="flex items-center space-x-1">
                    <strong>{detail.label} :</strong> <span>{detail.value}</span>
                  </div>
                ))}
              </div>
            </div>

            <p className="mt-3 text-center text-lg">
              <strong>{candidateName}</strong> has successfully completed the <strong>CDS1</strong> training!
            </p>
            <p className="text-center">This candidate is now eligible to receive a code...</p>
            <div className="text-center mt-4 ">
              <Button onClick={() => setShowModal(true)} >Add Code</Button>
            </div>
          </div>

          {showModal && (
            <div className="fixed inset-0 bg-yellow-900 bg-opacity-50 flex justify-center items-center">
              <div className="bg-yellow-100 p-6 rounded-lg shadow-lg w-96">
                <h3 className="text-xl font-semibold text-yellow-600">
                  Enter Code
                </h3>
                <input
                  type="text"
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  className="w-10/12 text-yellow-900 p-2 border border-yellow-300 rounded mt-2 ml-3"
                  placeholder="Enter code here..."
                />
                <div className="flex justify-end space-x-3 mt-1">
                  <Button onClick={() => setShowModal(false)} >
                    Cancel
                  </Button>
                  <Button
                    onClick={async () => {
                      if (!code.trim()) {
                        alert("Please enter a valid code.");
                        return;
                      }
                      try {
                        const id = CandidateID || stateCandidateId;
                        if (!id) {
                          alert("Candidate ID is missing.");
                          return;
                        }

                        const response = await updateCandidateCode(id, { Code: code });
                        if (response.Status === "Success") {
                          alert(`Code added to candidate ${candidateName} successfully!`);
                          setShowModal(false);
                        } else {
                          alert(`Failed to update code: ${response.Status}`);
                        }
                      } catch (error) {
                        alert("Error updating candidate code. Please try again.");
                      }
                    }}
                  >
                    Submit
                  </Button>
                </div>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default AVOCandidate;
