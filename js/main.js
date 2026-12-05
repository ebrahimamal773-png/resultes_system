// ===== الخطوة 2: كلاس Student مع الحقول الخاصة وحارس الأمان =====
class Student {
  #name;
  #grade1;
  #grade2;
  #grade3;
  #attendance;

  constructor(name, grade1, grade2, grade3, attendance) {
    // الإسناد عبر setters لتفعيل التحقق
    this.name = name;
    this.grade1 = grade1;
    this.grade2 = grade2;
    this.grade3 = grade3;
    this.attendance = attendance;
  }

  // دالة مساعدة خاصة للتحقق من الأرقام (0 - 100، وغير فارغ)
  static #validate(value, label) {
    if (value === "" || value === null || value === undefined || String(value).trim() === "") {
      throw new Error(`حقل «${label}» فارغ، من فضلك أدخل قيمة.`);
    }
    const num = Number(value);
    if (Number.isNaN(num)) {
      throw new Error(`حقل «${label}» يجب أن يكون رقماً.`);
    }
    if (num < 0 || num > 100) {
      throw new Error(`«${label}» يجب أن تكون بين 0 و 100.`);
    }
    return num;
  }

  get name() { return this.#name; }
  set name(value) {
    if (typeof value !== "string" || value.trim() === "") {
      throw new Error("من فضلك أدخل اسم الطالب.");
    }
    this.#name = value.trim();
  }

  get grade1() { return this.#grade1; }
  set grade1(value) { this.#grade1 = Student.#validate(value, "درجة المادة 1"); }

  get grade2() { return this.#grade2; }
  set grade2(value) { this.#grade2 = Student.#validate(value, "درجة المادة 2"); }

  get grade3() { return this.#grade3; }
  set grade3(value) { this.#grade3 = Student.#validate(value, "درجة المادة 3"); }

  get attendance() { return this.#attendance; }
  set attendance(value) { this.#attendance = Student.#validate(value, "نسبة الحضور"); }

  get average() {
    return (this.#grade1 + this.#grade2 + this.#grade3) / 3;
  }
}

// ===== الخطوة 3: التفاعل مع الشاشة =====
const studentsList = [];

const nameInput = document.getElementById("studentName");
const grade1Input = document.getElementById("grade1");
const grade2Input = document.getElementById("grade2");
const grade3Input = document.getElementById("grade3");
const attendanceInput = document.getElementById("attendance");
const addBtn = document.getElementById("addBtn");
const mercyBtn = document.getElementById("mercyBtn");
const errorBox = document.getElementById("errorBox");
const studentsBox = document.getElementById("studentsBox");
const reportBox = document.getElementById("reportBox");

// تهريب النصوص لمنع حقن HTML عند استخدام innerHTML
function escapeHTML(text) {
  const div = document.createElement("div");
  div.textContent = text;
  return div.innerHTML;
}

function renderStudents() {
  studentsBox.innerHTML = studentsList
    .map(
      (s) => `
      <div class="student-item">
        <span>${escapeHTML(s.name)}</span>
        <span class="avg-badge">المتوسط: ${s.average.toFixed(2)}</span>
      </div>`
    )
    .join("");
}

addBtn.onclick = function () {
  try {
    const student = new Student(
      nameInput.value,
      grade1Input.value,
      grade2Input.value,
      grade3Input.value,
      attendanceInput.value
    );

    studentsList.push(student);
    renderStudents();

    errorBox.classList.add("d-none");
    errorBox.textContent = "";
    [nameInput, grade1Input, grade2Input, grade3Input, attendanceInput].forEach(
      (input) => (input.value = "")
    );
    nameInput.focus();
  } catch (error) {
    errorBox.textContent = error.message;
    errorBox.classList.remove("d-none");
  }
};

// ===== الخطوة 4: لجنة الرأفة =====
mercyBtn.onclick = function () {
  // Filter: المتوسط من 40 حتى أقل من 50 (يشمل 49.67 مثلاً)
  const struggling = studentsList.filter((s) => s.average >= 40 && s.average < 50);

  // Map: إضافة 5 درجات رأفة
  const afterMercy = struggling.map((s) => ({
    name: s.name,
    newAverage: s.average + 5,
  }));

  // Reduce: مجموع المتوسطات الجديدة ثم القسمة مع منع القسمة على صفر
  const total = afterMercy.reduce((sum, s) => sum + s.newAverage, 0);
  const overall = afterMercy.length > 0 ? total / afterMercy.length : 0;

  if (afterMercy.length === 0) {
    reportBox.innerHTML = `<p class="mb-0">لا يوجد طلاب متعثرون يستحقون الرأفة.</p>`;
    return;
  }

  reportBox.innerHTML = `
    <div class="mb-3">
      <div class="text-muted">عدد الطلاب المتعثرين</div>
      <div class="report-stat">${afterMercy.length}</div>
    </div>
    <div class="mb-3">
      <div class="text-muted mb-1">الأسماء</div>
      <ul class="mb-0">
        ${afterMercy
          .map((s) => `<li>${escapeHTML(s.name)} — ${s.newAverage.toFixed(2)}</li>`)
          .join("")}
      </ul>
    </div>
    <div>
      <div class="text-muted">المتوسط العام بعد الرأفة</div>
      <div class="report-stat">${overall.toFixed(2)}</div>
    </div>`;
};
