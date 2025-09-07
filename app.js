const script = document.createElement('script');
script.src = 'https://cdn.jsdelivr.net/npm/chart.js';
document.head.appendChild(script);


async function fetchPatientData() {
    try {
        const response = await fetch('./patients.json');
        if (!response.ok) throw new Error(`HTTP error! Status: ${response.status}`);
        const data = await response.json();

       
        const jessicaData = data.find(patient => patient.name === "Jessica Taylor");
        if (!jessicaData) {
            console.error("Jessica Taylor not found");
            return;
        }

        
        const patientDiv = document.getElementById('patientJessica');
        if (patientDiv) {
            patientDiv.innerHTML = `<img src="${jessicaData.profile_picture}" alt="${jessicaData.name}"><h5>${jessicaData.name}, ${jessicaData.age}</h5>`;
        } else {
            console.error("Element with ID 'patientJessica' not found");
        }

        
        document.getElementById('patientImage').src = jessicaData.profile_picture;
        document.getElementById('patientName').textContent = jessicaData.name;
        document.getElementById('dob').textContent = jessicaData.date_of_birth;
        document.getElementById('gender').textContent = jessicaData.gender;
        document.getElementById('phone').textContent = jessicaData.phone_number;
        document.getElementById('emergencyContact').textContent = jessicaData.emergency_contact;
        document.getElementById('insurance').textContent = jessicaData.insurance_type;

        
        const history = jessicaData.diagnosis_history || [];
        const last = history.length > 0 ? history[0] : {};
        document.getElementById('respiratoryRate').textContent = `${last.respiratory_rate?.value || 'N/A'} bpm`;
        document.getElementById('respiratoryStatus').textContent = last.respiratory_rate?.levels || 'N/A';
        document.getElementById('temperature').textContent = `${last.temperature?.value || 'N/A'}°F`;
        document.getElementById('temperatureStatus').textContent = last.temperature?.levels || 'N/A';
        document.getElementById('heartRate').textContent = `${last.heart_rate?.value || 'N/A'} bpm`;
        document.getElementById('heartRateStatus').textContent = last.heart_rate?.levels || 'N/A';

       
        const diagnoses = jessicaData.diagnostic_list || [];
        diagnoses.slice(0, 4).forEach((diag, index) => {
            const item = document.getElementById(`diagnosisItem${index + 1}`);
            if (item) {
                item.children[0].textContent = diag.problem || diag.name || 'N/A';
                item.children[1].textContent = diag.description || 'N/A';
                item.children[2].textContent = diag.status || 'N/A';
            }
        });

        
        const labResults = jessicaData.lab_results || [];
        labResults.slice(0, 5).forEach((result, index) => {
            const resultItem = document.getElementById(`labResult${index + 1}`);
            if (resultItem) {
                const testName = result.lab_test || result || 'N/A';
                resultItem.innerHTML = `${testName} <span style="float: right;"><img src="./images/angle down.png"></span>`;
                if (result.download_link) {
                    resultItem.style.cursor = 'pointer';
                    resultItem.onclick = () => window.open(result.download_link, '_blank');
                }
            }
        });

        
        if (typeof Chart !== 'undefined') {
            createBloodPressureChart(history);
        } else {
            script.onload = () => createBloodPressureChart(history);
        }

    } catch (error) {
        console.error('Error fetching data:', error);
    }
}

function createBloodPressureChart(history) {
    const labels = history.map(entry => `${entry.month} ${entry.year}`);
    const systolicData = history.map(entry => entry.blood_pressure?.systolic?.value || null);
    const diastolicData = history.map(entry => entry.blood_pressure?.diastolic?.value || null);


    const canvas = document.getElementById('bloodPressureChart');
    if (canvas.chart) canvas.chart.destroy();

    canvas.chart = new Chart(canvas, {
        type: 'line',
        data: {
            labels: labels,
            datasets: [
                {
                    label: 'Systolic',
                    data: systolicData,
                    borderColor: 'rgb(75, 192, 192)',
                    fill: false,
                    tension: 0.1
                },
                {
                    label: 'Diastolic',
                    data: diastolicData,
                    borderColor: 'rgb(192, 75, 75)',
                    fill: false,
                    tension: 0.1
                }
            ]
        },
        options: {
            responsive: true,
            scales: {
                y: {
                    beginAtZero: false
                }
            }
        }
    });
}

fetchPatientData();