const $ = (id) => document.getElementById(id);

function round(v) {
  return Math.round(v * 10) / 10;
}

function num(value, fallback = 0) {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
}

function renderList(items) {
  return `<ul>${items.map((item) => `<li>${item}</li>`).join("")}</ul>`;
}

function setOutput(id, html) {
  const el = $(id);
  if (!el) return;
  el.innerHTML = html;
}

function setText(id, text) {
  const el = $(id);
  if (!el) return;
  el.textContent = text;
}

function bind(el, event, handler) {
  if (el) el.addEventListener(event, handler);
}

function initApp() {
  const fitnessForm = $("fitness-form");
  const maintenanceForm = $("maintenance-form");
  const freelanceForm = $("freelance-form");

  bind(fitnessForm, "submit", (e) => {
    e.preventDefault();
    const age = num($("age")?.value, 30);
    const weight = num($("weight")?.value, 72);
    const height = num($("height")?.value, 175);
    const sex = $("sex")?.value || "male";
    const goal = $("goal")?.value || "maintain";
    const activity = num($("activity")?.value, 1.55);

    const bmr = sex === "male"
      ? 10 * weight + 6.25 * height - 5 * age + 5
      : 10 * weight + 6.25 * height - 5 * age - 161;

    const tdee = bmr * activity;
    const goalAdjust = { cut: -400, maintain: 0, bulk: 300 }[goal] ?? 0;
    const targetCalories = Math.max(1200, tdee + goalAdjust);

    const protein = goal === "bulk" ? weight * 2.2 : weight * 2.0;
    const fat = weight * 0.8;
    const carbs = Math.max(50, (targetCalories - protein * 4 - fat * 9) / 4);

    const workouts = {
      cut: "4x strength + 3x cardio (Zone 2)",
      maintain: "3x strength + 2x mixed conditioning",
      bulk: "5x strength + 1x light cardio"
    };

    setOutput("fitness-output", renderList([
      `<span class="highlight">Target calories:</span> ${round(targetCalories)} kcal/day`,
      `Macros: Protein ${round(protein)}g, Fat ${round(fat)}g, Carbs ${round(carbs)}g`,
      `Training recommendation: ${workouts[goal] || workouts.maintain}`,
      "Recovery: Sleep 7.5-9h, hydration 30-35ml/kg, deload every 6-8 weeks."
    ]));
  });

  let stream;
  bind($("start-camera"), "click", async () => {
    if (!navigator.mediaDevices?.getUserMedia) {
      setText("meal-output", "Camera API is not available in this browser. You can still enter ingredients manually.");
      return;
    }

    try {
      stream = await navigator.mediaDevices.getUserMedia({ video: true });
      const cameraEl = $("camera");
      if (cameraEl) cameraEl.srcObject = stream;
    } catch (err) {
      setText("meal-output", `Unable to access camera: ${err.message}`);
    }
  });

  bind($("capture"), "click", () => {
    const video = $("camera");
    const canvas = $("snapshot");
    if (!video || !canvas) {
      setText("meal-output", "Camera elements are unavailable.");
      return;
    }

    const ctx = canvas.getContext("2d");
    if (!ctx) {
      setText("meal-output", "Unable to initialize capture context.");
      return;
    }

    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    const preview = $("preview");
    if (preview) preview.src = canvas.toDataURL("image/png");
  });

  const nutritionDb = {
    chicken: { calories: 165, protein: 31, carbs: 0, fat: 3.6 },
    rice: { calories: 130, protein: 2.7, carbs: 28, fat: 0.3 },
    broccoli: { calories: 35, protein: 2.4, carbs: 7, fat: 0.4 },
    egg: { calories: 78, protein: 6, carbs: 0.6, fat: 5 },
    salmon: { calories: 208, protein: 20, carbs: 0, fat: 13 },
    potato: { calories: 77, protein: 2, carbs: 17, fat: 0.1 },
    avocado: { calories: 160, protein: 2, carbs: 9, fat: 15 }
  };

  bind($("analyze-meal"), "click", () => {
    const foods = ($("ingredients")?.value || "")
      .split(",")
      .map((f) => f.trim().toLowerCase())
      .filter(Boolean);

    if (!foods.length) {
      setText("meal-output", "Add at least one ingredient for nutrition analysis.");
      return;
    }

    const total = { calories: 0, protein: 0, carbs: 0, fat: 0 };
    const missing = [];

    foods.forEach((food) => {
      const profile = nutritionDb[food];
      if (!profile) {
        missing.push(food);
        return;
      }
      total.calories += profile.calories;
      total.protein += profile.protein;
      total.carbs += profile.carbs;
      total.fat += profile.fat;
    });

    const notes = missing.length
      ? `Unknown items skipped: ${missing.join(", ")}.`
      : "All listed ingredients recognized.";

    setOutput("meal-output", renderList([
      `<span class="highlight">Estimated meal total</span> (per standard serving):`,
      `${round(total.calories)} kcal | Protein ${round(total.protein)}g | Carbs ${round(total.carbs)}g | Fat ${round(total.fat)}g`,
      notes,
      "Tip: For better accuracy, add exact grams for each ingredient in a future version."
    ]));
  });

  const maintenanceThreshold = {
    hvac: 3,
    "water-heater": 12,
    roof: 24,
    "smoke-detector": 6
  };

  bind(maintenanceForm, "submit", (e) => {
    e.preventDefault();
    const system = $("system-name")?.value || "hvac";
    const months = num($("months-since")?.value, 0);
    const usage = num($("usage")?.value, 5);
    const threshold = maintenanceThreshold[system] || 6;

    const stressFactor = Math.max(0.2, usage / 5);
    const riskScore = round((months / threshold) * stressFactor * 50);
    const clampedRisk = Math.max(1, Math.min(99, riskScore));

    const monthsToService = Math.max(0, round(threshold / stressFactor - months));
    const priority = clampedRisk > 75 ? "Immediate" : clampedRisk > 45 ? "Soon" : "Routine";

    setOutput("maintenance-output", renderList([
      `<span class="highlight">Risk score:</span> ${clampedRisk}/100 (${priority})`,
      `Recommended next service in ~${monthsToService} month(s).`,
      "Preventive action: inspect filters/seals, listen for unusual sounds, and log utility anomalies."
    ]));
  });

  const lessonBank = {
    travel: {
      Spanish: ["¿Dónde está la estación?", "Quisiera una habitación, por favor.", "¿Cuánto cuesta?"],
      French: ["Où est la gare ?", "Je voudrais une chambre, s'il vous plaît.", "Combien ça coûte ?"],
      Japanese: ["駅はどこですか？", "部屋をお願いします。", "いくらですか？"],
      Arabic: ["أين المحطة؟", "أريد غرفة من فضلك.", "بكم هذا؟"]
    },
    business: {
      Spanish: ["Necesitamos revisar el contrato.", "¿Cuál es la fecha límite?", "Confirmemos el presupuesto."],
      French: ["Nous devons revoir le contrat.", "Quelle est l'échéance ?", "Confirmons le budget."],
      Japanese: ["契約書を確認する必要があります。", "締め切りはいつですか？", "予算を確認しましょう。"],
      Arabic: ["نحتاج إلى مراجعة العقد.", "ما هو الموعد النهائي؟", "لنؤكد الميزانية."]
    },
    healthcare: {
      Spanish: ["¿Tiene alergias?", "Necesita tomar este medicamento.", "¿Dónde siente dolor?"],
      French: ["Avez-vous des allergies ?", "Vous devez prendre ce médicament.", "Où avez-vous mal ?"],
      Japanese: ["アレルギーはありますか？", "この薬を飲んでください。", "どこが痛いですか？"],
      Arabic: ["هل لديك حساسية؟", "يجب أن تتناول هذا الدواء.", "أين تشعر بالألم؟"]
    },
    culinary: {
      Spanish: ["Cortar en cubos pequeños.", "Cocinar a fuego lento.", "Agregar una pizca de sal."],
      French: ["Coupez en petits dés.", "Faites cuire à feu doux.", "Ajoutez une pincée de sel."],
      Japanese: ["小さな角切りにします。", "弱火で調理します。", "塩をひとつまみ加えます。"],
      Arabic: ["قطّع إلى مكعبات صغيرة.", "اطبخ على نار هادئة.", "أضف رشة ملح."]
    }
  };

  bind($("generate-lesson"), "click", () => {
    const language = $("target-language")?.value || "Spanish";
    const niche = $("niche")?.value || "travel";
    const phrases = lessonBank[niche]?.[language] || lessonBank.travel.Spanish;

    setOutput("lesson-output", renderList([
      `<span class="highlight">${language} (${niche}) micro-lesson:</span>`,
      ...phrases.map((p, i) => `${i + 1}. ${p}`),
      "Practice flow: read aloud 3x, record yourself, and replay for pronunciation adjustments."
    ]));
  });

  bind(freelanceForm, "submit", (e) => {
    e.preventDefault();
    const expenses = Math.max(0, num($("expenses")?.value, 2500));
    const savingsRate = Math.min(0.8, Math.max(0, num($("savings-rate")?.value, 20) / 100));
    const hours = Math.max(1, num($("billable-hours")?.value, 90));
    const complexity = Math.max(1, num($("complexity")?.value, 1.3));
    const urgency = Math.max(1, num($("urgency")?.value, 1.1));
    const fee = Math.min(0.4, Math.max(0, num($("fee")?.value, 10) / 100));

    const targetIncome = expenses / Math.max(0.1, (1 - savingsRate));
    const baseHourly = targetIncome / hours;
    const suggestedRate = (baseHourly * complexity * urgency) / Math.max(0.1, (1 - fee));
    const taxReserve = targetIncome * 0.25;

    setOutput("freelance-output", renderList([
      `<span class="highlight">Minimum sustainable hourly:</span> $${round(baseHourly)}`,
      `<span class="highlight">Suggested project hourly quote:</span> $${round(suggestedRate)}`,
      `Revenue target: $${round(targetIncome)} / month (incl. ${Math.round(savingsRate * 100)}% savings goal)`,
      `Set aside approx. $${round(taxReserve)} monthly for taxes.`,
      "Pricing guardrail: Never discount below base hourly unless scope is reduced."
    ]));
  });

  window.addEventListener("beforeunload", () => {
    if (stream) {
      stream.getTracks().forEach((track) => track.stop());
    }
  });
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initApp);
} else {
  initApp();
}
