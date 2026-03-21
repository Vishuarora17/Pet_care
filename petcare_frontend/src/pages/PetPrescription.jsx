import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import api from "../api/axiosConfig";

const PetPrescription = () => {

  const { petId } = useParams();
  const [prescriptions, setPrescriptions] = useState([]);

  useEffect(() => {
    loadPrescriptions();
  }, []);

  const loadPrescriptions = async () => {
    try {

      const res = await api.get(`/prescriptions/view/pet/${petId}`);
      setPrescriptions(res.data);

    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="page-container">

      <h2>Pet Prescriptions</h2>

      {prescriptions.length === 0 && <p>No prescriptions found.</p>}

      {prescriptions.map((p) => (

        <div key={p.id} className="card" style={{padding:"1rem",marginBottom:"1rem"}}>

          <p><strong>Doctor:</strong> {p.doctorName}</p>

          <p><strong>Medicine:</strong> {p.medicineName}</p>

          <p>
            <strong>Time:</strong>
            {p.morning && " Morning"}
            {p.afternoon && " Afternoon"}
            {p.night && " Night"}
          </p>

          <p><strong>Duration:</strong> {p.durationDays} days</p>

        </div>

      ))}

    </div>
  );
};

export default PetPrescription;