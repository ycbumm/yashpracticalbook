/**
 * Practical Notebook App Logic
 */

// State
let practicals = [];
let userProfile = {
    college: '',
    student: '',
    semester: ''
};
let currentPracticalId = null;

// DOM Elements
const elements = {
    practicalList: document.getElementById('practical-list'),
    addBtn: document.getElementById('add-btn'),
    saveBtn: document.getElementById('save-btn'),
    deleteBtn: document.getElementById('delete-btn'),
    notebookTitle: document.getElementById('notebook-title'),

    // Profile
    collegeInput: document.getElementById('college-name'),
    studentInput: document.getElementById('student-name'),
    semesterInput: document.getElementById('semester'),
    shareBtn: document.getElementById('linkedin-btn'),

    // Inputs
    inputs: {
        id: null, // internal ID
        expNo: document.getElementById('exp-no'),
        expDate: document.getElementById('exp-date'),
        title: document.getElementById('exp-title'),
        aim: document.getElementById('aim'),
        principle: document.getElementById('principle'),
        procedure: document.getElementById('procedure'),
        result: document.getElementById('result'),
        skills: document.getElementById('skills'),
    },

    // Photo Upload
    photoUploadArea: document.getElementById('photo-upload-area'),
    photoInput: document.getElementById('photo-input'),
    photoPreviewGrid: document.getElementById('photo-preview-grid')
};

// --- Initialization ---

function init() {
    loadData();
    renderSidebar();

    // Bind Profile Inputs
    if (elements.collegeInput) elements.collegeInput.value = userProfile.college || '';
    if (elements.studentInput) elements.studentInput.value = userProfile.student || '';
    if (elements.semesterInput) elements.semesterInput.value = userProfile.semester || '';

    // If we have saved practicals, load the first one, otherwise create new
    if (practicals.length > 0) {
        loadPractical(practicals[0].id);
    } else {
        createNewPractical();
    }

    setupEventListeners();
}

// --- Data Management ---

function loadData() {
    const pData = localStorage.getItem('practicalNotebook_data');
    if (pData) {
        practicals = JSON.parse(pData);
    }

    const uData = localStorage.getItem('practicalNotebook_profile');
    if (uData) {
        userProfile = JSON.parse(uData);
    }
}

function savePracticalsToStorage() {
    try {
        localStorage.setItem('practicalNotebook_data', JSON.stringify(practicals));
    } catch (e) {
        alert('Storage quota exceeded! Try removing some photos or text.');
        console.error('Storage error', e);
    }
}

function saveProfileToStorage() {
    userProfile.college = elements.collegeInput.value;
    userProfile.student = elements.studentInput.value;
    userProfile.semester = elements.semesterInput.value;
    localStorage.setItem('practicalNotebook_profile', JSON.stringify(userProfile));
}

function getPractical(id) {
    return practicals.find(p => p.id === id);
}

function createNewPractical() {
    currentPracticalId = Date.now().toString(); // Simple ID generation

    const newPractical = {
        id: currentPracticalId,
        expNo: '',
        expDate: new Date().toISOString().split('T')[0],
        title: '',
        aim: '',
        principle: '',
        procedure: '',
        result: '',
        skills: '',
        photos: [] // Array of base64 strings
    };

    practicals.unshift(newPractical); // Add to top
    savePracticalsToStorage();
    renderSidebar();
    loadPractical(currentPracticalId);
}

function deletePractical(id) {
    if (!confirm('Are you sure you want to delete this practical?')) return;

    practicals = practicals.filter(p => p.id !== id);
    savePracticalsToStorage();
    renderSidebar();

    if (practicals.length > 0) {
        loadPractical(practicals[0].id);
    } else {
        createNewPractical(); // Always keep one
    }
}

// --- UI Logic ---

function renderSidebar() {
    elements.practicalList.innerHTML = '';

    if (practicals.length === 0) {
        elements.practicalList.innerHTML = '<li class="empty-state">No practicals</li>';
        return;
    }

    practicals.forEach(p => {
        const li = document.createElement('li');
        li.textContent = p.title || `Experiment ${p.expNo || '(Untitled)'}`;
        if (p.id === currentPracticalId) {
            li.classList.add('active');
        }
        li.onclick = () => loadPractical(p.id);
        elements.practicalList.appendChild(li);
    });
}

function loadPractical(id) {
    currentPracticalId = id;
    const p = getPractical(id);

    if (!p) return;

    // Update Sidebar Selection
    document.querySelectorAll('.practical-list li').forEach(li => li.classList.remove('active'));
    renderSidebar(); // Re-render to highlight correct one (lazy way)

    // Populate Form
    elements.inputs.expNo.value = p.expNo || '';
    elements.inputs.expDate.value = p.expDate || '';
    elements.inputs.title.value = p.title || '';
    elements.inputs.aim.value = p.aim || '';
    elements.inputs.principle.value = p.principle || '';
    elements.inputs.procedure.value = p.procedure || '';
    elements.inputs.result.value = p.result || '';
    elements.inputs.skills.value = p.skills || '';

    // Update Header
    elements.notebookTitle.textContent = p.title || 'My Practical Notebook';

    // Render Photos
    renderPhotos(p.photos);

    // Show delete button
    elements.deleteBtn.classList.remove('hidden');
}

function saveCurrentState() {
    if (!currentPracticalId) return;

    const pIndex = practicals.findIndex(p => p.id === currentPracticalId);
    if (pIndex === -1) return;

    // Update object
    practicals[pIndex] = {
        ...practicals[pIndex],
        expNo: elements.inputs.expNo.value,
        expDate: elements.inputs.expDate.value,
        title: elements.inputs.title.value,
        aim: elements.inputs.aim.value,
        principle: elements.inputs.principle.value,
        procedure: elements.inputs.procedure.value,
        result: elements.inputs.result.value,
        skills: elements.inputs.skills.value,
        // photos are updated directly in the photos array as they are added/removed
    };

    savePracticalsToStorage();
    renderSidebar();
    elements.notebookTitle.textContent = elements.inputs.title.value || 'My Practical Notebook';

    // Visual feedback
    const originalText = elements.saveBtn.textContent;
    elements.saveBtn.textContent = 'Saved!';
    setTimeout(() => {
        elements.saveBtn.textContent = originalText;
    }, 1500);
}

// --- Photo Handling ---

function renderPhotos(photoArray) {
    elements.photoPreviewGrid.innerHTML = '';

    if (!photoArray) return;

    photoArray.forEach((base64, index) => {
        const div = document.createElement('div');
        div.className = 'preview-item';

        const img = document.createElement('img');
        img.src = base64;

        const removeBtn = document.createElement('div');
        removeBtn.className = 'remove-photo';
        removeBtn.textContent = '×';
        removeBtn.onclick = (e) => {
            e.stopPropagation();
            removePhoto(index);
        };

        div.appendChild(img);
        div.appendChild(removeBtn);
        elements.photoPreviewGrid.appendChild(div);
    });
}

function handleFiles(files) {
    const p = getPractical(currentPracticalId);
    if (!p) return;

    if (!p.photos) p.photos = [];

    Array.from(files).forEach(file => {
        if (!file.type.startsWith('image/')) return;

        const reader = new FileReader();
        reader.onload = (e) => {
            const base64 = e.target.result;
            // Basic size check - roughly 500KB limit per image to save LocalStorage
            if (base64.length > 700000) {
                alert(`Image ${file.name} is too large. Please resize it.`);
                return;
            }
            p.photos.push(base64);
            saveCurrentState(); // Auto-save on photo add
            renderPhotos(p.photos);
        };
        reader.readAsDataURL(file);
    });
}

function removePhoto(index) {
    const p = getPractical(currentPracticalId);
    if (!p) return;

    p.photos.splice(index, 1);
    saveCurrentState();
    renderPhotos(p.photos);
}

// --- LinkedIn Sharing ---

async function shareToLinkedIn() {
    const p = getPractical(currentPracticalId);
    if (!p) {
        alert("Please create or select a practical first.");
        return;
    }

    const title = p.title || 'My Experiment';
    const aim = p.aim ? `🎯 Aim:\n${p.aim}` : '';
    const result = p.result ? `📝 Result:\n${p.result}` : '';
    const skills = p.skills ? `🧠 Skills Learned:\n${p.skills}` : '';
    const expNo = p.expNo ? `Experiment No: ${p.expNo}` : '';

    const textToShare = `🧪 I just completed a new practical!\n\n${title}\n${expNo}\n\n${aim}\n\n${result}\n\n${skills}\n\n#PracticalNotebook #Science #Learning`;

    try {
        await navigator.clipboard.writeText(textToShare);
        const proceed = confirm("Experiment details copied to clipboard!\n\nClick OK to open LinkedIn and paste your post.");
        if (proceed) {
            window.open('https://www.linkedin.com/feed/', '_blank');
        }
    } catch (err) {
        console.error('Failed to copy: ', err);
        alert('Could not copy to clipboard. Please copy manually.');
    }
}

// --- Event Listeners ---

function setupEventListeners() {
    // Add New
    elements.addBtn.onclick = createNewPractical;

    // Save (Manual)
    elements.saveBtn.onclick = saveCurrentState;

    // LinkedIn Share
    if (elements.shareBtn) {
        elements.shareBtn.onclick = shareToLinkedIn;
    }

    // Delete
    elements.deleteBtn.onclick = () => deletePractical(currentPracticalId);

    // Profile Auto-save
    elements.collegeInput.addEventListener('blur', saveProfileToStorage);
    elements.studentInput.addEventListener('blur', saveProfileToStorage);
    elements.semesterInput.addEventListener('blur', saveProfileToStorage);

    // Auto-save on input blur (optional, but good for UX)
    const inputs = Object.values(elements.inputs);
    inputs.forEach(input => {
        if (input) {
            input.addEventListener('blur', saveCurrentState);
        }
    });

    // Photo Area Drag & Drop
    const zone = elements.photoUploadArea;

    zone.addEventListener('click', () => elements.photoInput.click());

    elements.photoInput.addEventListener('change', (e) => {
        handleFiles(e.target.files);
        elements.photoInput.value = ''; // Reset
    });

    ['dragenter', 'dragover', 'dragleave', 'drop'].forEach(eventName => {
        zone.addEventListener(eventName, preventDefaults, false);
    });

    function preventDefaults(e) {
        e.preventDefault();
        e.stopPropagation();
    }

    ['dragenter', 'dragover'].forEach(eventName => {
        zone.addEventListener(eventName, () => zone.classList.add('drag-active'), false);
    });

    ['dragleave', 'drop'].forEach(eventName => {
        zone.addEventListener(eventName, () => zone.classList.remove('drag-active'), false);
    });

    zone.addEventListener('drop', (e) => {
        const dt = e.dataTransfer;
        const files = dt.files;
        handleFiles(files);
    }, false);
}

// Boot
init();

