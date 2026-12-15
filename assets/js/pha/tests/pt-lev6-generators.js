function getRandomInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
}

function roundTo(value, decimals) {
    const dp = typeof decimals === 'number' ? decimals : 0;
    const factor = Math.pow(10, dp);
    return Math.round((Number(value) + Number.EPSILON) * factor) / factor;
}

function formatNumberWithCommas(num) {
    return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
}

function roundToNearestIncrement(value, increment) {
    return roundTo(Math.round(value / increment) * increment, 2);
}

function pickSteppedValue(minVal, maxVal, step) {
    const steps = Math.max(0, Math.floor((maxVal - minVal) / step));
    const idx = getRandomInt(0, steps);
    const stepStr = String(step);
    const decimals = stepStr.includes('.') ? stepStr.split('.')[1].length : 0;
    return roundTo(minVal + idx * step, decimals);
}

function pickRandomItem(items) {
    return items[getRandomInt(0, items.length - 1)];
}

window.CurrentTestGenerators = [];

function generateAlternatingDoseTablets(q_id, roundToDecimalPlaces) {
    const scenarios = [
        {
            drug: 'warfarin',
            higherStrengths: [3, 5],
            conditionClause: "Assuming that the patient's INR remains stable and within the acceptable range for their condition",
            shortConditionClause: "Assuming that the patient's INR remains stable",
            tabletPrefix: 'warfarin '
        },
        {
            drug: 'prednisolone',
            higherStrengths: [5],
            conditionClause: "Assuming that the patient's clinical condition remains stable",
            shortConditionClause: "Assuming that the patient's clinical condition remains stable",
            tabletPrefix: ''
        }
    ];

    const supplyDaysList = [14, 28];

    let scenario, age, supplyDays, higherStrength, doseA, doseB, halfDays;
    let onesDayA, onesDayB, higherDayA, higherDayB, totalOneMgTablets;

    while (true) {
        scenario = scenarios[getRandomInt(0, scenarios.length - 1)];
        age = getRandomInt(42, 78);
        supplyDays = supplyDaysList[getRandomInt(0, supplyDaysList.length - 1)];
        halfDays = supplyDays / 2;
        higherStrength = scenario.higherStrengths[getRandomInt(0, scenario.higherStrengths.length - 1)];

        doseA = getRandomInt(2, 9);
        doseB = getRandomInt(2, 9);

        const diff = Math.abs(doseA - doseB);
        if (diff === 0 || diff > 2) {
            continue;
        }

        const higherNeededOnA = doseA >= higherStrength;
        const higherNeededOnB = doseB >= higherStrength;
        if (!higherNeededOnA && !higherNeededOnB) {
            continue;
        }

        higherDayA = higherNeededOnA ? Math.floor(doseA / higherStrength) : 0;
        onesDayA = higherNeededOnA ? doseA % higherStrength : doseA;

        higherDayB = higherNeededOnB ? Math.floor(doseB / higherStrength) : 0;
        onesDayB = higherNeededOnB ? doseB % higherStrength : doseB;

        totalOneMgTablets = roundTo((onesDayA * halfDays) + (onesDayB * halfDays), 0);

        if (totalOneMgTablets <= 0) {
            continue;
        }

        break;
    }

    const useFullCondition = scenario.drug === 'warfarin' && Math.random() < 0.5;
    const conditionText = useFullCondition ? scenario.conditionClause : scenario.shortConditionClause;
    const tabletLabel = `${scenario.tabletPrefix}1 mg`;

    const question_text =
        `A ${age}-year-old patient has a prescription for ${scenario.drug} tablets with the directions ` +
        `'Take ${doseA} mg and ${doseB} mg on alternating days', but the quantity is missing. ` +
        `You have 1 mg and ${higherStrength} mg ${scenario.drug} tablets available to make up the required dose. ` +
        `${conditionText}, what is the exact number of ${tabletLabel} tablets that would be required for a ` +
        `${supplyDays}-day supply alongside the sufficient supply of ${higherStrength} mg tablets? ` +
        `Give your answer as a whole number.`;

    function describeDayBreakdown(dose, higherCount, onesCount) {
        if (higherCount > 0 && onesCount > 0) {
            const hWord = higherCount === 1 ? 'One' : 'Two';
            const oWord = onesCount === 1 ? 'One' : (onesCount === 2 ? 'Two' : 'Three');
            return `On ${dose} mg days: ${hWord} ${higherStrength} mg tablet + ${oWord} 1 mg ${onesCount === 1 ? 'tablet is' : 'tablets are'} required.`;
        }
        if (higherCount > 0 && onesCount === 0) {
            const hWord = higherCount === 1 ? 'One' : 'Two';
            return `On ${dose} mg days: ${hWord} ${higherStrength} mg ${higherCount === 1 ? 'tablet is' : 'tablets are'} required (no 1 mg tablets needed).`;
        }
        const oWord = onesCount === 1 ? 'One' : (onesCount === 2 ? 'Two' : 'Three');
        return `On ${dose} mg days: ${oWord} 1 mg ${onesCount === 1 ? 'tablet is' : 'tablets are'} required (${higherStrength} mg tablet is too high).`;
    }

    const lineA = describeDayBreakdown(doseA, higherDayA, onesDayA);
    const lineB = describeDayBreakdown(doseB, higherDayB, onesDayB);

    const calcA = roundTo(onesDayA * halfDays, 0);
    const calcB = roundTo(onesDayB * halfDays, 0);

    const solution_text =
        `**Step 1: Determine 1 mg tablets needed per dose** <br />` +
        `To minimize the total tablet count, the ${higherStrength} mg strength is used as the base. <br />` +
        `- ${lineA} <br />` +
        `- ${lineB} <br />` +
        `<br />` +
        `**Step 2: Calculate for the ${supplyDays}-day period (${halfDays} days of each dose)** <br />` +
        `- 1 mg tablets for ${doseA} mg days: ${onesDayA} ${onesDayA === 1 ? 'tablet' : 'tablets'} x ${halfDays} days = ${calcA} tablets. <br />` +
        `- 1 mg tablets for ${doseB} mg days: ${onesDayB} ${onesDayB === 1 ? 'tablet' : 'tablets'} x ${halfDays} days = ${calcB} tablets. <br />` +
        `<br />` +
        `**Step 3: Calculate total 1 mg tablets** <br />` +
        `${calcA} tablets + ${calcB} tablets = ${totalOneMgTablets} tablets. <br />` +
        `<br />` +
        `**Answer:** ${totalOneMgTablets}`;

    return {
        id: q_id,
        question: question_text,
        answer: totalOneMgTablets,
        solution: solution_text
    };
}
window.CurrentTestGenerators.push(generateAlternatingDoseTablets);

function generateDisplacementVolumeInjection(q_id, roundToDecimalPlaces) {
    const profiles = [
        {
            drug: 'amoxicillin',
            vialMg: 1000,
            displacementMl: 0.8,
            diluentMl: 20,
            diluent: 'water for injection',
            dosesMgPerKg: [50],
            frequencies: ['QDS', 'TDS'],
            indications: ['for suspected endocarditis', ''],
            ageRange: [8, 15],
            weightRange: [28, 55]
        },
        {
            drug: 'amoxicillin',
            vialMg: 500,
            displacementMl: 0.4,
            diluentMl: 4.6,
            diluent: 'water for injection',
            dosesMgPerKg: [25, 100],
            frequencies: ['TDS'],
            indications: [''],
            ageRange: [1, 6],
            weightRange: [8, 22]
        },
        {
            drug: 'amoxicillin',
            vialMg: 1000,
            displacementMl: 0.8,
            diluentMl: 19.2,
            diluent: 'water for injection',
            dosesMgPerKg: [50],
            frequencies: ['TDS'],
            indications: [''],
            ageRange: [8, 14],
            weightRange: [30, 52]
        },
        {
            drug: 'benzylpenicillin',
            vialMg: 600,
            displacementMl: 0.4,
            diluentMl: 9.6,
            diluent: '0.9% sodium chloride',
            dosesMgPerKg: [30],
            frequencies: ['every 6 hours'],
            indications: ['for a severe infection', ''],
            ageRange: [2, 8],
            weightRange: [12, 28]
        },
        {
            drug: 'benzylpenicillin',
            vialMg: 600,
            displacementMl: 0.4,
            diluentMl: 11.6,
            diluent: 'water for injection',
            dosesMgPerKg: [50],
            frequencies: ['every 6 hours'],
            indications: [''],
            ageRange: [3, 8],
            weightRange: [15, 25]
        },
        {
            drug: 'benzylpenicillin',
            vialMg: 1200,
            displacementMl: 0.8,
            diluentMl: 11.2,
            diluent: 'water for injection',
            dosesMgPerKg: [60],
            frequencies: ['every 6 hours'],
            indications: [''],
            ageRange: [1, 6],
            weightRange: [10, 20]
        },
        {
            drug: 'cefuroxime',
            vialMg: 750,
            displacementMl: 0.5,
            diluentMl: 14.5,
            diluent: 'water for injection',
            dosesMgPerKg: [25],
            frequencies: ['TDS'],
            indications: ['for a soft tissue infection', ''],
            ageRange: [4, 12],
            weightRange: [16, 40]
        },
        {
            drug: 'flucloxacillin',
            vialMg: 1000,
            displacementMl: 0.7,
            diluentMl: 19.3,
            diluent: 'water for injection',
            dosesMgPerKg: [50],
            frequencies: ['QDS'],
            indications: ['for osteomyelitis', ''],
            ageRange: [8, 15],
            weightRange: [28, 55]
        },
        {
            drug: 'flucloxacillin',
            vialMg: 1000,
            displacementMl: 0.7,
            diluentMl: 9.3,
            diluent: 'water for injection',
            dosesMgPerKg: [25],
            frequencies: ['QDS'],
            indications: [''],
            ageRange: [5, 12],
            weightRange: [18, 42]
        },
        {
            drug: 'flucloxacillin',
            vialMg: 250,
            displacementMl: 0.2,
            diluentMl: 4.8,
            diluent: 'water for injection',
            dosesMgPerKg: [50],
            frequencies: ['QDS'],
            indications: [''],
            ageRange: [1, 4],
            weightRange: [8, 16]
        },
        {
            drug: 'co-amoxiclav',
            vialMg: 600,
            displacementMl: 0.45,
            diluentMl: 11.55,
            diluent: 'water for injection',
            dosesMgPerKg: [30],
            frequencies: ['TDS'],
            indications: ['for a respiratory tract infection', ''],
            ageRange: [1, 5],
            weightRange: [8, 18]
        },
        {
            drug: 'ceftriaxone',
            vialMg: 1000,
            displacementMl: 0.6,
            diluentMl: 9.4,
            diluent: '1% lidocaine',
            dosesMgPerKg: [20],
            frequencies: ['OD'],
            indications: ['for meningitis', ''],
            ageRange: [6, 15],
            weightRange: [22, 60]
        },
        {
            drug: 'vancomycin',
            vialMg: 500,
            displacementMl: 0.3,
            diluentMl: 9.7,
            diluent: 'water for injection',
            dosesMgPerKg: [15],
            frequencies: ['every 6 hours'],
            indications: [''],
            ageRange: [2, 10],
            weightRange: [12, 35]
        },
        {
            drug: 'meropenem',
            vialMg: 500,
            displacementMl: 0.4,
            diluentMl: 9.6,
            diluent: 'water for injection',
            dosesMgPerKg: [20],
            frequencies: ['TDS'],
            indications: ['for a complicated infection', ''],
            ageRange: [4, 12],
            weightRange: [16, 40]
        },
        {
            drug: 'meropenem',
            vialMg: 1000,
            displacementMl: 0.8,
            diluentMl: 19.2,
            diluent: 'water for injection',
            dosesMgPerKg: [15],
            frequencies: ['TDS'],
            indications: [''],
            ageRange: [8, 15],
            weightRange: [28, 55]
        },
        {
            drug: 'cefotaxime',
            vialMg: 1000,
            displacementMl: 0.6,
            diluentMl: 9.4,
            diluent: 'water for injection',
            dosesMgPerKg: [50],
            frequencies: ['TDS'],
            indications: [''],
            ageRange: [6, 14],
            weightRange: [22, 48]
        },
        {
            drug: 'teicoplanin',
            vialMg: 400,
            displacementMl: 0.2,
            diluentMl: 3.8,
            diluent: 'water for injection',
            dosesMgPerKg: [10],
            frequencies: ['OD'],
            indications: [''],
            ageRange: [4, 12],
            weightRange: [16, 42]
        },
        {
            drug: 'ceftazidime',
            vialMg: 2000,
            displacementMl: 1.2,
            diluentMl: 18.8,
            diluent: 'water for injection',
            dosesMgPerKg: [30],
            frequencies: ['TDS'],
            indications: [''],
            ageRange: [10, 16],
            weightRange: [35, 65]
        }
    ];

    const sexes = [
        { noun: 'girl', pronoun: 'her' },
        { noun: 'boy', pronoun: 'his' }
    ];

    const dp = typeof roundToDecimalPlaces === 'number' ? roundToDecimalPlaces : 1;

    let profile, sex, age, weightKg, mgPerKg, frequency, indication;
    let doseMg, totalVolumeMl, rawVolumeMl, roundedAnswer;

    while (true) {
        profile = profiles[getRandomInt(0, profiles.length - 1)];
        sex = sexes[getRandomInt(0, sexes.length - 1)];
        age = getRandomInt(profile.ageRange[0], profile.ageRange[1]);
        weightKg = getRandomInt(profile.weightRange[0], profile.weightRange[1]);
        mgPerKg = profile.dosesMgPerKg[getRandomInt(0, profile.dosesMgPerKg.length - 1)];
        frequency = profile.frequencies[getRandomInt(0, profile.frequencies.length - 1)];
        indication = profile.indications[getRandomInt(0, profile.indications.length - 1)];

        doseMg = roundTo(weightKg * mgPerKg, 2);
        totalVolumeMl = roundTo(profile.diluentMl + profile.displacementMl, 3);
        rawVolumeMl = (doseMg / profile.vialMg) * totalVolumeMl;

        if (doseMg <= 0 || rawVolumeMl <= 0 || rawVolumeMl > 60) {
            continue;
        }

        roundedAnswer = roundTo(rawVolumeMl, dp);
        if (roundedAnswer <= 0) {
            continue;
        }

        break;
    }

    const indicationSuffix = indication ? ` ${indication}` : '';
    const freqPart = profile.drug === 'teicoplanin' && Math.random() < 0.5 ? '' : ` ${frequency}`;

    const question_text =
        `A ${age}-year-old ${sex.noun} weighing ${weightKg} kg has been prescribed ` +
        `${profile.drug} ${mgPerKg} mg/kg${freqPart}${indicationSuffix}. ` +
        `The displacement volume for a ${profile.vialMg} mg ${profile.drug} vial is ${profile.displacementMl} mL. ` +
        `Each vial is reconstituted with ${profile.diluentMl} mL of ${profile.diluent}. ` +
        `How many millilitres of the injection are required for each prescribed dose? ` +
        `Give your answer to one decimal place.`;

    const formattedDose = doseMg.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    const formattedVial = profile.vialMg.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    const formattedTotalVol = roundTo(totalVolumeMl, 2).toString();
    const formattedExactVol = roundTo(rawVolumeMl, 3).toString();
    const formattedAnswer = roundedAnswer.toFixed(dp);

    const solution_text =
        `**Step 1: Dose (Need)** <br /> ${weightKg} kg x ${mgPerKg} mg/kg = ${formattedDose} mg <br />` +
        `**Step 2: Volume required** <br /> Using \\( \\frac{\\text{Need}}{\\text{Have}} \\times \\text{Volume} \\): <br />` +
        `Total volume = ${profile.diluentMl} mL + ${profile.displacementMl} mL = ${formattedTotalVol} mL <br />` +
        `\\( \\frac{${formattedDose} \\text{ mg}}{${formattedVial} \\text{ mg}} \\times ${formattedTotalVol} \\text{ mL} = ${formattedExactVol} \\text{ mL} \\) <br />` +
        `**Answer:** ${formattedAnswer} mL`;

    return {
        id: q_id,
        question: question_text,
        answer: roundedAnswer,
        solution: solution_text
    };
}
window.CurrentTestGenerators.push(generateDisplacementVolumeInjection);

function generateDopamineInfusionRate(q_id, roundToDecimalPlaces) {
    const concentrationsMgPerMl = [1.25, 1.6, 2, 3, 4, 5];
    const dosesMicrogPerKgPerMin = [2, 2.5, 3, 4, 5, 6, 7.5, 10, 15];
    const settings = [
        'is admitted to ITU following a coronary artery bypass graft',
        'is admitted with cardiogenic shock',
        'is admitted to ITU',
        'is admitted with heart failure',
        'is admitted following cardiac surgery',
        'is admitted following a bypass graft'
    ];
    const sexes = [
        { noun: 'man', pronoun: 'his' },
        { noun: 'woman', pronoun: 'her' }
    ];

    const dp = typeof roundToDecimalPlaces === 'number' ? roundToDecimalPlaces : 1;

    let sex, age, weightKg, doseRate, concMgPerMl, setting;
    let microgPerMin, microgPerHr, needMgPerHr, rawMlPerHr, roundedAnswer;

    while (true) {
        sex = sexes[getRandomInt(0, sexes.length - 1)];
        age = getRandomInt(50, 86);
        weightKg = getRandomInt(48, 95);
        doseRate = dosesMicrogPerKgPerMin[getRandomInt(0, dosesMicrogPerKgPerMin.length - 1)];
        concMgPerMl = concentrationsMgPerMl[getRandomInt(0, concentrationsMgPerMl.length - 1)];
        setting = settings[getRandomInt(0, settings.length - 1)];

        microgPerMin = roundTo(weightKg * doseRate, 2);
        microgPerHr = roundTo(microgPerMin * 60, 2);
        needMgPerHr = roundTo(microgPerHr / 1000, 4);
        rawMlPerHr = needMgPerHr / concMgPerMl;

        if (needMgPerHr <= 0 || rawMlPerHr <= 0 || rawMlPerHr > 50) {
            continue;
        }

        roundedAnswer = roundTo(rawMlPerHr, dp);
        if (roundedAnswer <= 0) {
            continue;
        }

        break;
    }

    const askOneDecimalExplicitly = Math.random() < 0.5;
    const roundingSentence = askOneDecimalExplicitly ? ' Give your answer to one decimal place.' : '';

    const question_text =
        `A ${age}-year-old ${sex.noun}, weighing ${weightKg} kg, ${setting} and is prescribed ` +
        `dopamine ${doseRate} microg/kg/min IV. Calculate the rate in ml/hr at which a solution of ` +
        `dopamine must be infused if dopamine is administered as a ${concMgPerMl} mg/ml solution.` +
        roundingSentence;

    const formattedMicrogPerHr = microgPerHr.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    const formattedNeedMg = needMgPerHr.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    const formattedExactMl = roundTo(rawMlPerHr, 3).toString();
    const formattedAnswer = roundedAnswer.toFixed(dp);

    const solution_text =
        `**Step 1: Dose (Need)** <br />` +
        `${weightKg} kg x ${doseRate} microg/kg/min x 60 min = ${formattedMicrogPerHr} microg/hr <br />` +
        `${formattedMicrogPerHr} / 1000 = ${formattedNeedMg} mg/hr (Need) <br />` +
        `<br />` +
        `**Step 2: Using \\( \\frac{\\text{Need}}{\\text{Have}} \\times \\text{Supplied In} \\)** <br />` +
        `\\( \\frac{${formattedNeedMg} \\text{ mg}}{${concMgPerMl} \\text{ mg}} \\times 1 \\text{ ml} = ${formattedExactMl} \\text{ ml/hr} \\) <br />` +
        `**Answer:** ${formattedAnswer}`;

    return {
        id: q_id,
        question: question_text,
        answer: roundedAnswer,
        solution: solution_text
    };
}
window.CurrentTestGenerators.push(generateDopamineInfusionRate);


function generateLiquidSupplyVolume(q_id, roundToDecimalPlaces) {
    const profiles = [
        {
            drug: 'morphine',
            doseRange: [5, 30],
            extraDoses: [2.5, 12.5, 50],
            intervalHours: [3, 4, 6, 8, 12],
            daysRange: [1, 14],
            pctRangeTenths: [1, 20],
            extraPcts: [0.05, 0.15, 0.25],
            trailingClauses: [' following a fall', ' following an unfortunate accident', '']
        },
        {
            drug: 'codeine phosphate',
            doseRange: [15, 45],
            extraDoses: [],
            intervalHours: [6, 8],
            daysRange: [3, 10],
            pctRangeTenths: [2, 8],
            extraPcts: [],
            trailingClauses: ['']
        },
        {
            drug: 'codeine',
            doseRange: [8, 30],
            extraDoses: [],
            intervalHours: [4, 6, 8],
            daysRange: [3, 10],
            pctRangeTenths: [2, 6],
            extraPcts: [],
            trailingClauses: ['']
        },
        {
            drug: 'oxycodone',
            doseRange: [2, 15],
            extraDoses: [2.5, 7.5],
            intervalHours: [4, 6, 8],
            daysRange: [3, 10],
            pctRangeTenths: [1, 3],
            extraPcts: [0.05, 0.15],
            trailingClauses: ['']
        },
        {
            drug: 'methadone',
            doseRange: [5, 25],
            extraDoses: [],
            intervalHours: [6, 12],
            daysRange: [5, 14],
            pctRangeTenths: [1, 5],
            extraPcts: [0.25],
            trailingClauses: ['']
        },
        {
            drug: 'paracetamol',
            dosesList: [250, 500],
            intervalHours: [4, 6],
            daysRange: [1, 7],
            pctRangeTenths: [25, 50],
            extraPcts: [2.5],
            trailingClauses: ['']
        },
        {
            drug: 'chloral hydrate',
            dosesList: [25, 50, 100],
            intervalHours: [6, 8, 12],
            daysRange: [3, 7],
            pctRangeTenths: [5, 10],
            extraPcts: [],
            trailingClauses: ['']
        }
    ];

    const stockPhrases = [
        'You hold a {pct}% w/v {drug} mixture in your hospital dispensary stock.',
        'You hold a {pct}% w/v mixture in your hospital dispensary stock.',
        'The available stock is a {pct}% w/v mixture.',
        'You hold a {pct}% w/v mixture in your stock.',
        'The pharmacy holds a {pct}% w/v mixture in stock.',
        'You have a {pct}% w/v mixture available.',
        'The hospital stock is a {pct}% w/v mixture.',
        'You hold a {pct}% w/v {drug} mixture in stock.',
        'The dispensary stock is a {pct}% w/v mixture.',
        'The stock is a {pct}% w/v mixture.',
        'Your stock is a {pct}% w/v {drug} mixture.',
        'Your stock is a {pct}% w/v mixture.',
        'The stock concentration is {pct}% w/v.',
        'Stock is {pct}% w/v.',
        'The dispensary stock is {pct}% w/v.'
    ];

    const dp = typeof roundToDecimalPlaces === 'number' ? roundToDecimalPlaces : 0;

    let profile, doseMg, intervalHr, days, pctWv, trailingClause, stockPhrase;
    let dosesPerDay, totalDoses, totalNeedMg, haveMgPer100Ml, rawVolumeMl, roundedAnswer;

    while (true) {
        profile = profiles[getRandomInt(0, profiles.length - 1)];

        if (profile.dosesList) {
            doseMg = profile.dosesList[getRandomInt(0, profile.dosesList.length - 1)];
        } else if (profile.extraDoses.length > 0 && Math.random() < 0.2) {
            doseMg = profile.extraDoses[getRandomInt(0, profile.extraDoses.length - 1)];
        } else {
            doseMg = getRandomInt(profile.doseRange[0], profile.doseRange[1]);
        }

        intervalHr = profile.intervalHours[getRandomInt(0, profile.intervalHours.length - 1)];
        days = getRandomInt(profile.daysRange[0], profile.daysRange[1]);

        if (profile.extraPcts.length > 0 && Math.random() < 0.2) {
            pctWv = profile.extraPcts[getRandomInt(0, profile.extraPcts.length - 1)];
        } else {
            pctWv = roundTo(getRandomInt(profile.pctRangeTenths[0], profile.pctRangeTenths[1]) / 10, 1);
        }

        trailingClause = profile.trailingClauses[getRandomInt(0, profile.trailingClauses.length - 1)];
        stockPhrase = stockPhrases[getRandomInt(0, stockPhrases.length - 1)];

        if (24 % intervalHr !== 0) {
            continue;
        }

        dosesPerDay = 24 / intervalHr;
        totalDoses = dosesPerDay * days;
        totalNeedMg = roundTo(totalDoses * doseMg, 2);
        haveMgPer100Ml = roundTo(pctWv * 1000, 0);

        if (haveMgPer100Ml <= 0 || totalNeedMg <= 0) {
            continue;
        }

        rawVolumeMl = (totalNeedMg / haveMgPer100Ml) * 100;
        roundedAnswer = roundTo(rawVolumeMl, dp);

        if (roundedAnswer < 5 || roundedAnswer > 500) {
            continue;
        }

        break;
    }

    const useTrailingOneDecimal = Number.isInteger(pctWv) && Math.random() < 0.4;
    const pctDisplay = useTrailingOneDecimal ? pctWv.toFixed(1) : pctWv.toString();

    const formattedStockSentence = stockPhrase
        .replace('{pct}', pctDisplay)
        .replace('{drug}', profile.drug);

    const question_text =
        `A patient is prescribed ${doseMg} mg of ${profile.drug} every ${intervalHr} hours for ${days} days${trailingClause}. ` +
        `${formattedStockSentence} ` +
        `How many millilitres should you supply in total? Give your answer as a whole number.`;

    const formattedNeedMg = formatNumberWithCommas(totalNeedMg);
    const formattedHaveMg = formatNumberWithCommas(haveMgPer100Ml);
    const exactVolRounded = roundTo(rawVolumeMl, 2);
    const formattedExactVol = Number.isInteger(exactVolRounded)
        ? exactVolRounded.toFixed(1)
        : exactVolRounded.toString();
    const formattedAnswer = roundedAnswer.toString();

    const needsGramLine = [0.1, 0.2, 0.4, 0.5].includes(pctWv) && Math.random() < 0.5;
    const concLine = needsGramLine
        ? `${pctDisplay}% w/v means ${pctDisplay} g in 100 ml = ${formattedHaveMg} mg in 100 ml <br />`
        : `${pctDisplay}% w/v means ${formattedHaveMg} mg in 100 ml <br />`;

    const solution_text =
        `**Step 1: Dose (Need)** <br />` +
        `Doses per day: 24 / ${intervalHr} = ${dosesPerDay} doses <br />` +
        `Total doses: ${dosesPerDay} doses x ${days} days = ${totalDoses} doses <br />` +
        `Total mg needed: ${totalDoses} doses x ${doseMg} mg = ${formattedNeedMg} mg <br />` +
        `<br />` +
        `**Step 2: Using \\( \\frac{\\text{Need}}{\\text{Have}} \\times \\text{Supplied In} \\)** <br />` +
        concLine +
        `\\( \\frac{${formattedNeedMg} \\text{ mg}}{${formattedHaveMg} \\text{ mg}} \\times 100 \\text{ ml} = ${formattedExactVol} \\text{ ml} \\) <br />` +
        `<br />` +
        `**Answer:** ${formattedAnswer}`;

    return {
        id: q_id,
        question: question_text,
        answer: roundedAnswer,
        solution: solution_text
    };
}
window.CurrentTestGenerators.push(generateLiquidSupplyVolume);



function generateBioequivalenceDose(q_id, roundToDecimalPlaces) {
    const scenarios = [
        {
            type: 'digoxin_elixir_to_tablet',
            drug: 'digoxin',
            unit: 'microg',
            concMicrogPerMl: 50,
            volumeRangeTenths: [15, 65],
            fromBioavailabilityList: [0.75, 0.8, 0.85],
            toBioavailabilityList: [0.6, 0.65, 0.7],
            tabletStrengthChoices: [62.5, 125, 250],
            contexts: [
                'as the swallowing difficulties they experienced since a recent stroke have significantly improved',
                'following successful treatment for heart failure',
                'to simplify their long-term medication management',
                'as they recover from acute dysphagia',
                'prior to discharge from the hospital',
                'following a review of their medication',
                'to improve medication adherence'
            ]
        },
        {
            type: 'phenytoin_switch',
            drug: 'phenytoin',
            unit: 'mg',
            doseRangeTens: [15, 50],
            options: [
                {
                    fromForm: 'phenytoin sodium capsules',
                    toForm: 'phenytoin chewable tablets',
                    fFrom: 0.92,
                    fTo: 0.85,
                    reason: 'to assist with administration following clinical review',
                    tabletStrengthChoices: [50]
                },
                {
                    fromForm: 'phenytoin sodium capsules',
                    toForm: 'phenytoin oral suspension',
                    fFrom: 0.92,
                    fTo: 0.8,
                    reason: 'following the removal of a nasogastric tube',
                    tabletStrengthChoices: null
                },
                {
                    fromForm: 'phenytoin oral suspension',
                    toForm: 'phenytoin sodium capsules',
                    fFrom: 0.8,
                    fTo: 0.92,
                    reason: 'to improve dose accuracy at home',
                    tabletStrengthChoices: [25, 50, 100]
                }
            ]
        },
        {
            type: 'morphine_switch',
            drug: 'morphine',
            unit: 'mg',
            perDoseRange: [5, 25],
            intervalList: [4, 6, 8],
            dailyDoseRangeTens: [4, 15],
            fromBioavailabilityList: [0.3, 0.35, 0.4],
            toBioavailabilityList: [0.45, 0.5, 0.6],
            tabletStrengthChoices: [10, 20, 30, 50]
        },
        {
            type: 'ciclosporin_switch',
            drug: 'ciclosporin',
            unit: 'mg',
            doseRangeTens: [10, 35],
            fromBioavailabilityList: [0.3, 0.35],
            toBioavailabilityList: [0.45, 0.5],
            tabletStrengthChoices: [25, 50, 100]
        },
        {
            type: 'liquid_to_tablet_general',
            unit: 'mg',
            volumeRange: [5, 30],
            concList: [5, 7.5, 10, 12.5, 15, 20, 25],
            fromBioavailabilityList: [0.4, 0.5, 0.55, 0.6, 0.7, 0.85, 0.9],
            toBioavailabilityList: [0.4, 0.45, 0.5, 0.65, 0.7, 0.75, 0.85, 0.9, 0.95],
            tabletStrengthChoices: [25, 50, 100, 125, 200]
        },
        {
            type: 'general_formulation_switch',
            unit: 'mg',
            drugLabels: [
                'an oral medication',
                'oral drug X tablets',
                'oral drug Y tablets',
                'oral aminophylline',
                'a daily drug',
                'a medication'
            ],
            doseRangeTens: [10, 95],
            fromBioavailabilityList: [0.25, 0.3, 0.45, 0.5, 0.6, 0.75, 0.8],
            toBioavailabilityList: [0.4, 0.5, 0.65, 0.75, 0.85, 0.9, 0.95],
            tabletStrengthChoices: [25, 50, 100]
        }
    ];

    let pickedType, question_text, solution_text, finalAnswer;
    let currentDose, targetAbsorbed, rawNewDose, increment, roundedDose, numTablets;

    while (true) {
        pickedType = scenarios[getRandomInt(0, scenarios.length - 1)].type;
        const askForTabletCount = Math.random() < 0.5;

        if (pickedType === 'digoxin_elixir_to_tablet') {
            const sc = scenarios[0];
            const volMl = roundTo(getRandomInt(sc.volumeRangeTenths[0], sc.volumeRangeTenths[1]) / 10, 1);
            const fFrom = sc.fromBioavailabilityList[getRandomInt(0, sc.fromBioavailabilityList.length - 1)];
            const fTo = sc.toBioavailabilityList[getRandomInt(0, sc.toBioavailabilityList.length - 1)];
            if (fFrom === fTo) continue;

            increment = sc.tabletStrengthChoices[getRandomInt(0, sc.tabletStrengthChoices.length - 1)];
            const context = sc.contexts[getRandomInt(0, sc.contexts.length - 1)];

            currentDose = roundTo(volMl * sc.concMicrogPerMl, 2);
            targetAbsorbed = roundTo(currentDose * fFrom, 2);
            rawNewDose = targetAbsorbed / fTo;
            roundedDose = roundToNearestIncrement(rawNewDose, increment);
            numTablets = roundTo(roundedDose / increment, 0);

            if (roundedDose <= 0 || numTablets <= 0) continue;

            const exactNewStr = roundTo(rawNewDose, 2).toFixed(2);
            finalAnswer = askForTabletCount ? numTablets : roundedDose;

            const endingQuestion = askForTabletCount
                ? `Round your answer to the nearest ${increment} microg tablet and give the number of tablets required daily.`
                : `What dose of digoxin tablets (F = ${fTo}), in micrograms, would provide the equivalent daily dose? Round your answer to the nearest ${increment} microg.`;

            const introQuestion = askForTabletCount
                ? `A patient is being transitioned from digoxin ${sc.concMicrogPerMl} microg/mL elixir to ${increment} microg tablets (F = ${fTo}) ${context}. ` +
                  `The patient is currently prescribed ${volMl} mL once daily (F = ${fFrom}). `
                : `A patient is being transitioned from digoxin ${sc.concMicrogPerMl} microg/mL elixir to tablets ${context}. ` +
                  `The patient is currently prescribed ${volMl} mL once daily (F = ${fFrom}). `;

            question_text = introQuestion + endingQuestion;

            const step3 = askForTabletCount
                ? `<br />**Step 3: Round to nearest ${increment} microg tablet and calculate tablet count** <br />` +
                  `Rounded dose = ${formatNumberWithCommas(roundedDose)} microg <br />` +
                  `Number of tablets = ${formatNumberWithCommas(roundedDose)} microg / ${increment} microg = ${numTablets} ${numTablets === 1 ? 'tablet' : 'tablets'} <br />` +
                  `<br />**Answer:** ${numTablets}`
                : `<br />**Answer:** ${formatNumberWithCommas(roundedDose)} (Rounded to the nearest ${increment} microg)`;

            solution_text =
                `**Step 1: Calculate amount currently absorbed (Target)** <br />` +
                `Current dose: ${volMl} mL x ${sc.concMicrogPerMl} microg/mL = ${formatNumberWithCommas(currentDose)} microg <br />` +
                `Target Absorbed = ${formatNumberWithCommas(currentDose)} microg x ${fFrom} = ${formatNumberWithCommas(targetAbsorbed)} microg <br />` +
                `<br />` +
                `**Step 2: Calculate equivalent new dose** <br />` +
                `New Dose = ${formatNumberWithCommas(targetAbsorbed)} microg / ${fTo} = ${exactNewStr} microg <br />` +
                step3;
            break;
        }

        if (pickedType === 'phenytoin_switch') {
            const sc = scenarios[1];
            const option = sc.options[getRandomInt(0, sc.options.length - 1)];
            if (askForTabletCount && !option.tabletStrengthChoices) continue;

            currentDose = getRandomInt(sc.doseRangeTens[0], sc.doseRangeTens[1]) * 10;
            increment = option.tabletStrengthChoices
                ? option.tabletStrengthChoices[getRandomInt(0, option.tabletStrengthChoices.length - 1)]
                : [50, 100][getRandomInt(0, 1)];

            targetAbsorbed = roundTo(currentDose * option.fFrom, 2);
            rawNewDose = targetAbsorbed / option.fTo;
            roundedDose = roundToNearestIncrement(rawNewDose, increment);
            numTablets = roundTo(roundedDose / increment, 0);

            if (roundedDose <= 0 || numTablets <= 0) continue;

            const exactNewStr = roundTo(rawNewDose, 2).toFixed(2);
            finalAnswer = askForTabletCount ? numTablets : roundedDose;

            const unitFormLabel = option.toForm.includes('capsule') ? 'capsule' : 'tablet';

            question_text = askForTabletCount
                ? `A patient is switching from ${option.fromForm} to ${increment} mg ${option.toForm} (F = ${option.fTo}) ${option.reason}. ` +
                  `The patient currently takes ${currentDose} mg daily (F = ${option.fFrom}). ` +
                  `Round your answer to the nearest ${increment} mg ${unitFormLabel} and give the number of ${unitFormLabel}s required daily.`
                : `A patient is switching from ${option.fromForm} to ${option.toForm} ${option.reason}. ` +
                  `The patient currently takes ${currentDose} mg daily (F = ${option.fFrom}). ` +
                  `What dose of ${option.toForm} (F = ${option.fTo}), in milligrams, is required to provide the equivalent daily dose? ` +
                  `Round your answer to the nearest ${increment} mg.`;

            const step3 = askForTabletCount
                ? `<br />**Step 3: Round to nearest ${increment} mg ${unitFormLabel} and calculate count** <br />` +
                  `Rounded dose = ${formatNumberWithCommas(roundedDose)} mg <br />` +
                  `Number of ${unitFormLabel}s = ${formatNumberWithCommas(roundedDose)} mg / ${increment} mg = ${numTablets} ${numTablets === 1 ? unitFormLabel : unitFormLabel + 's'} <br />` +
                  `<br />**Answer:** ${numTablets}`
                : `<br />**Answer:** ${formatNumberWithCommas(roundedDose)} (Rounded to the nearest ${increment} mg)`;

            solution_text =
                `**Step 1: Calculate amount currently absorbed (Target)** <br />` +
                `Target Absorbed = ${formatNumberWithCommas(currentDose)} mg x ${option.fFrom} = ${formatNumberWithCommas(targetAbsorbed)} mg <br />` +
                `<br />` +
                `**Step 2: Calculate equivalent new dose** <br />` +
                `New Dose = ${formatNumberWithCommas(targetAbsorbed)} mg / ${option.fTo} = ${exactNewStr} mg <br />` +
                step3;
            break;
        }

        if (pickedType === 'morphine_switch') {
            const sc = scenarios[2];
            const useInterval = Math.random() < 0.5;
            const fFrom = sc.fromBioavailabilityList[getRandomInt(0, sc.fromBioavailabilityList.length - 1)];
            const fTo = sc.toBioavailabilityList[getRandomInt(0, sc.toBioavailabilityList.length - 1)];
            if (fFrom === fTo) continue;

            increment = sc.tabletStrengthChoices[getRandomInt(0, sc.tabletStrengthChoices.length - 1)];

            if (useInterval) {
                const perDose = getRandomInt(sc.perDoseRange[0], sc.perDoseRange[1]);
                const intervalHr = sc.intervalList[getRandomInt(0, sc.intervalList.length - 1)];
                const dosesPerDay = 24 / intervalHr;
                currentDose = perDose * dosesPerDay;
                targetAbsorbed = roundTo(currentDose * fFrom, 2);
                rawNewDose = targetAbsorbed / fTo;
                roundedDose = roundToNearestIncrement(rawNewDose, increment);
                numTablets = roundTo(roundedDose / increment, 0);

                if (roundedDose <= 0 || numTablets <= 0) continue;

                const exactNewStr = roundTo(rawNewDose, 2).toFixed(2);
                finalAnswer = askForTabletCount ? numTablets : roundedDose;

                question_text = askForTabletCount
                    ? `A patient is transitioning from hospital to home care and is being switched from oral morphine solution to ${increment} mg modified-release morphine tablets (F = ${fTo}). ` +
                      `The current liquid dose is ${perDose} mg administered every ${intervalHr} hours (F = ${fFrom}). ` +
                      `Round your answer to the nearest ${increment} mg tablet and give the number of tablets required daily.`
                    : `A patient is transitioning from hospital to home care and is being switched from oral morphine solution to modified-release morphine tablets. ` +
                      `The current liquid dose is ${perDose} mg administered every ${intervalHr} hours (F = ${fFrom}). ` +
                      `Calculate the equivalent total daily tablet dose (F = ${fTo}) in milligrams. ` +
                      `Round your answer to the nearest ${increment} mg.`;

                const step3 = askForTabletCount
                    ? `<br />**Step 3: Round to nearest ${increment} mg tablet and calculate tablet count** <br />` +
                      `Rounded dose = ${formatNumberWithCommas(roundedDose)} mg <br />` +
                      `Number of tablets = ${formatNumberWithCommas(roundedDose)} mg / ${increment} mg = ${numTablets} ${numTablets === 1 ? 'tablet' : 'tablets'} <br />` +
                      `<br />**Answer:** ${numTablets}`
                    : `<br />**Answer:** ${formatNumberWithCommas(roundedDose)} (Rounded to the nearest ${increment} mg)`;

                solution_text =
                    `**Step 1: Calculate amount currently absorbed (Target)** <br />` +
                    `Daily dose: ${perDose} mg x ${dosesPerDay} doses = ${formatNumberWithCommas(currentDose)} mg <br />` +
                    `Target Absorbed = ${formatNumberWithCommas(currentDose)} mg x ${fFrom} = ${formatNumberWithCommas(targetAbsorbed)} mg <br />` +
                    `<br />` +
                    `**Step 2: Calculate equivalent new dose** <br />` +
                    `New Dose = ${formatNumberWithCommas(targetAbsorbed)} mg / ${fTo} = ${exactNewStr} mg <br />` +
                    step3;
                break;
            } else {
                currentDose = getRandomInt(sc.dailyDoseRangeTens[0], sc.dailyDoseRangeTens[1]) * 10;
                targetAbsorbed = roundTo(currentDose * fFrom, 2);
                rawNewDose = targetAbsorbed / fTo;
                roundedDose = roundToNearestIncrement(rawNewDose, increment);
                numTablets = roundTo(roundedDose / increment, 0);

                if (roundedDose <= 0 || numTablets <= 0) continue;

                const exactNewStr = roundTo(rawNewDose, 2).toFixed(2);
                finalAnswer = askForTabletCount ? numTablets : roundedDose;

                question_text = askForTabletCount
                    ? `A patient requires a switch from oral morphine solution to ${increment} mg morphine tablets (F = ${fTo}) for the management of chronic pain following discharge from hospital. ` +
                      `The current daily liquid dose is ${currentDose} mg (F = ${fFrom}). ` +
                      `Round your answer to the nearest ${increment} mg tablet and give the number of tablets required daily.`
                    : `A patient requires a switch from oral morphine solution to morphine tablets for the management of chronic pain following discharge from hospital. ` +
                      `The current daily liquid dose is ${currentDose} mg (F = ${fFrom}). ` +
                      `Calculate the equivalent total daily dose for the morphine tablets (F = ${fTo}) in milligrams. ` +
                      `Round your answer to the nearest ${increment} mg.`;

                const step3 = askForTabletCount
                    ? `<br />**Step 3: Round to nearest ${increment} mg tablet and calculate tablet count** <br />` +
                      `Rounded dose = ${formatNumberWithCommas(roundedDose)} mg <br />` +
                      `Number of tablets = ${formatNumberWithCommas(roundedDose)} mg / ${increment} mg = ${numTablets} ${numTablets === 1 ? 'tablet' : 'tablets'} <br />` +
                      `<br />**Answer:** ${numTablets}`
                    : `<br />**Answer:** ${formatNumberWithCommas(roundedDose)} (Rounded to the nearest ${increment} mg)`;

                solution_text =
                    `**Step 1: Calculate amount currently absorbed (Target)** <br />` +
                    `Target Absorbed = ${formatNumberWithCommas(currentDose)} mg x ${fFrom} = ${formatNumberWithCommas(targetAbsorbed)} mg <br />` +
                    `<br />` +
                    `**Step 2: Calculate equivalent new dose** <br />` +
                    `New Dose = ${formatNumberWithCommas(targetAbsorbed)} mg / ${fTo} = ${exactNewStr} mg <br />` +
                    step3;
                break;
            }
        }

        if (pickedType === 'ciclosporin_switch') {
            const sc = scenarios[3];
            currentDose = getRandomInt(sc.doseRangeTens[0], sc.doseRangeTens[1]) * 10;
            const fFrom = sc.fromBioavailabilityList[getRandomInt(0, sc.fromBioavailabilityList.length - 1)];
            const fTo = sc.toBioavailabilityList[getRandomInt(0, sc.toBioavailabilityList.length - 1)];
            increment = sc.tabletStrengthChoices[getRandomInt(0, sc.tabletStrengthChoices.length - 1)];

            targetAbsorbed = roundTo(currentDose * fFrom, 2);
            rawNewDose = targetAbsorbed / fTo;
            roundedDose = roundToNearestIncrement(rawNewDose, increment);
            numTablets = roundTo(roundedDose / increment, 0);

            if (roundedDose <= 0 || numTablets <= 0) continue;

            const exactNewStr = roundTo(rawNewDose, 2).toFixed(2);
            finalAnswer = askForTabletCount ? numTablets : roundedDose;

            question_text = askForTabletCount
                ? `A patient on a specialty ward is being switched from oral ciclosporin solution to ${increment} mg ciclosporin capsules (F = ${fTo}) following clinical stabilisation. ` +
                  `The current oral solution dose is ${currentDose} mg daily (F = ${fFrom}). ` +
                  `Round your answer to the nearest ${increment} mg capsule and give the number of capsules required daily.`
                : `A patient on a specialty ward is being switched from oral ciclosporin solution to ciclosporin capsules following clinical stabilisation. ` +
                  `The current oral solution dose is ${currentDose} mg daily (F = ${fFrom}). ` +
                  `Calculate the equivalent total daily capsule dose (F = ${fTo}) in milligrams. ` +
                  `Round your answer to the nearest ${increment} mg.`;

            const step3 = askForTabletCount
                ? `<br />**Step 3: Round to nearest ${increment} mg capsule and calculate capsule count** <br />` +
                  `Rounded dose = ${formatNumberWithCommas(roundedDose)} mg <br />` +
                  `Number of capsules = ${formatNumberWithCommas(roundedDose)} mg / ${increment} mg = ${numTablets} ${numTablets === 1 ? 'capsule' : 'capsules'} <br />` +
                  `<br />**Answer:** ${numTablets}`
                : `<br />**Answer:** ${formatNumberWithCommas(roundedDose)} (Rounded to the nearest ${increment} mg)`;

            solution_text =
                `**Step 1: Calculate amount currently absorbed (Target)** <br />` +
                `Target Absorbed = ${formatNumberWithCommas(currentDose)} mg x ${fFrom} = ${formatNumberWithCommas(targetAbsorbed)} mg <br />` +
                `<br />` +
                `**Step 2: Calculate equivalent new dose** <br />` +
                `New Dose = ${formatNumberWithCommas(targetAbsorbed)} mg / ${fTo} = ${exactNewStr} mg <br />` +
                step3;
            break;
        }

        if (pickedType === 'liquid_to_tablet_general') {
            const sc = scenarios[4];
            const volMl = getRandomInt(sc.volumeRange[0], sc.volumeRange[1]);
            const concMgPerMl = sc.concList[getRandomInt(0, sc.concList.length - 1)];
            const fLiq = sc.fromBioavailabilityList[getRandomInt(0, sc.fromBioavailabilityList.length - 1)];
            const fTab = sc.toBioavailabilityList[getRandomInt(0, sc.toBioavailabilityList.length - 1)];
            if (fLiq === fTab) continue;

            increment = sc.tabletStrengthChoices[getRandomInt(0, sc.tabletStrengthChoices.length - 1)];

            currentDose = roundTo(volMl * concMgPerMl, 2);
            targetAbsorbed = roundTo(currentDose * fLiq, 2);
            rawNewDose = targetAbsorbed / fTab;
            roundedDose = roundToNearestIncrement(rawNewDose, increment);
            numTablets = roundTo(roundedDose / increment, 0);

            if (roundedDose <= 0 || numTablets <= 0) continue;

            const exactNewStr = roundTo(rawNewDose, 1).toFixed(1);
            finalAnswer = askForTabletCount ? numTablets : roundedDose;

            question_text = askForTabletCount
                ? `A patient is transitioning from a liquid medication to ${increment} mg tablets to assist with medication compliance. ` +
                  `The current dose is ${volMl} mL of a ${concMgPerMl} mg/mL liquid daily ( \\( F = ${fLiq}\\) ). ` +
                  `If the tablet has a bioavailability of \\( F = ${fTab}\\), round your answer to the nearest ${increment} mg tablet and give the number of tablets required daily.`
                : `A patient is transitioning from a liquid medication to a tablet to assist with medication compliance. ` +
                  `The current dose is ${volMl} mL of a ${concMgPerMl} mg/mL liquid daily ( \\( F = ${fLiq}\\) ). ` +
                  `What is the equivalent dose of the tablet ( \\( F = ${fTab}\\) ), in milligrams, to provide the equivalent dose? ` +
                  `Round your answer to the nearest ${increment} mg.`;

            const step3 = askForTabletCount
                ? `<br />**Step 3: Round to nearest ${increment} mg tablet and calculate tablet count** <br />` +
                  `Rounded dose = ${formatNumberWithCommas(roundedDose)} mg <br />` +
                  `Number of tablets = ${formatNumberWithCommas(roundedDose)} mg / ${increment} mg = ${numTablets} ${numTablets === 1 ? 'tablet' : 'tablets'} <br />` +
                  `<br />**Answer:** ${numTablets}`
                : `<br />**Answer:** ${formatNumberWithCommas(roundedDose)} (Rounded to the nearest ${increment} mg)`;

            solution_text =
                `**Step 1: Calculate amount currently absorbed (Target)** <br />` +
                `Current dose: \\(${volMl} \\text{ mL} \\times ${concMgPerMl} \\text{ mg/mL} = ${formatNumberWithCommas(currentDose)} \\text{ mg}\\) <br />` +
                `\\( \\text{Target Absorbed} = ${formatNumberWithCommas(currentDose)} \\text{ mg} \\times ${fLiq} = ${formatNumberWithCommas(targetAbsorbed)} \\text{ mg}\\) <br />` +
                `<br />` +
                `**Step 2: Calculate equivalent new dose** <br />` +
                `\\( \\text{New Dose} = ${formatNumberWithCommas(targetAbsorbed)} \\text{ mg} \\div ${fTab} = ${exactNewStr} \\text{ mg}\\) <br />` +
                step3;
            break;
        }

        if (pickedType === 'general_formulation_switch') {
            const sc = scenarios[5];
            currentDose = getRandomInt(sc.doseRangeTens[0], sc.doseRangeTens[1]) * 10;
            const f1 = sc.fromBioavailabilityList[getRandomInt(0, sc.fromBioavailabilityList.length - 1)];
            const f2 = sc.toBioavailabilityList[getRandomInt(0, sc.toBioavailabilityList.length - 1)];
            if (f1 === f2) continue;

            const drugLabel = sc.drugLabels[getRandomInt(0, sc.drugLabels.length - 1)];
            increment = sc.tabletStrengthChoices[getRandomInt(0, sc.tabletStrengthChoices.length - 1)];

            targetAbsorbed = roundTo(currentDose * f1, 2);
            rawNewDose = targetAbsorbed / f2;
            roundedDose = roundToNearestIncrement(rawNewDose, increment);
            numTablets = roundTo(roundedDose / increment, 0);

            if (roundedDose <= 0 || numTablets <= 0) continue;

            const exactNewStr = roundTo(rawNewDose, 2).toFixed(2);
            finalAnswer = askForTabletCount ? numTablets : roundedDose;

            question_text = askForTabletCount
                ? `A patient is transitioning from ${currentDose} mg of ${drugLabel} daily (F = ${f1}) to ${increment} mg tablets of a new formulation (F = ${f2}). ` +
                  `Round your answer to the nearest ${increment} mg tablet and give the number of tablets required daily.`
                : `A patient is transitioning from ${currentDose} mg of ${drugLabel} daily (F = ${f1}) to a new tablet formulation (F = ${f2}). ` +
                  `Calculate the equivalent daily dose in milligrams. ` +
                  `Round your answer to the nearest ${increment} mg.`;

            const step3 = askForTabletCount
                ? `<br />**Step 3: Round to nearest ${increment} mg tablet and calculate tablet count** <br />` +
                  `Rounded dose = ${formatNumberWithCommas(roundedDose)} mg <br />` +
                  `Number of tablets = ${formatNumberWithCommas(roundedDose)} mg / ${increment} mg = ${numTablets} ${numTablets === 1 ? 'tablet' : 'tablets'} <br />` +
                  `<br />**Answer:** ${numTablets}`
                : `<br />**Answer:** ${formatNumberWithCommas(roundedDose)} (Rounded to the nearest ${increment} mg)`;

            solution_text =
                `**Step 1: Calculate amount currently absorbed (Target)** <br />` +
                `Target Absorbed = ${formatNumberWithCommas(currentDose)} mg x ${f1} = ${formatNumberWithCommas(targetAbsorbed)} mg <br />` +
                `<br />` +
                `**Step 2: Calculate equivalent new dose** <br />` +
                `New Dose = ${formatNumberWithCommas(targetAbsorbed)} mg / ${f2} = ${exactNewStr} mg <br />` +
                step3;
            break;
        }
    }

    return {
        id: q_id,
        question: question_text,
        answer: finalAnswer,
        solution: solution_text
    };
}
window.CurrentTestGenerators.push(generateBioequivalenceDose);


function generateInfusionDilutionVolume(q_id, roundToDecimalPlaces) {
    const profiles = [
        {
            drug: 'meropenem',
            vialMg: 1000,
            vialLabel: '1 g',
            reconstitutionMl: 20,
            doseMgPerKgRange: [10, 20],
            targetConcMgPerMlList: [2.5, 4, 5, 10],
            diluentList: ['0.9% sodium chloride'],
            indications: [
                'osteomyelitis',
                'an intra-abdominal infection',
                'sepsis',
                'endocarditis',
                'severe pneumonia'
            ],
            ageRange: [45, 85],
            weightRange: [48, 95]
        },
        {
            drug: 'meropenem',
            vialMg: 500,
            vialLabel: '500 mg',
            reconstitutionMl: 10,
            doseMgPerKgRange: [10, 20],
            targetConcMgPerMlList: [2.5, 4, 5],
            diluentList: ['0.9% sodium chloride'],
            indications: [
                'an intra-abdominal infection',
                'endocarditis',
                'sepsis',
                'meningitis'
            ],
            ageRange: [45, 85],
            weightRange: [48, 92]
        },
        {
            drug: 'vancomycin',
            vialMg: 1000,
            vialLabel: '1 g',
            reconstitutionMl: 20,
            doseMgPerKgList: [10, 15],
            targetConcMgPerMlList: [4, 5],
            diluentList: ['0.9% sodium chloride'],
            indications: [
                'a severe MRSA infection',
                'osteomyelitis',
                'severe sepsis',
                'endocarditis'
            ],
            ageRange: [45, 85],
            weightRange: [50, 95]
        },
        {
            drug: 'vancomycin',
            vialMg: 500,
            vialLabel: '500 mg',
            reconstitutionMl: 10,
            doseMgPerKgList: [10, 15],
            targetConcMgPerMlList: [4, 5],
            diluentList: ['0.9% sodium chloride'],
            indications: [
                'a complicated infection',
                'bacteraemia',
                'osteomyelitis'
            ],
            ageRange: [42, 82],
            weightRange: [48, 90]
        },
        {
            drug: 'flucloxacillin',
            vialMg: 1000,
            vialLabel: '1 g',
            reconstitutionMl: 20,
            doseMgPerKgList: [25, 50],
            targetConcMgPerMlList: [8, 10, 12.5],
            diluentList: ['0.9% sodium chloride'],
            indications: [
                'a bone infection',
                'severe cellulitis',
                'a complicated infection',
                'osteomyelitis'
            ],
            ageRange: [40, 84],
            weightRange: [48, 92]
        },
        {
            drug: 'flucloxacillin',
            vialMg: 500,
            vialLabel: '500 mg',
            reconstitutionMl: 10,
            doseMgPerKgList: [25, 50],
            targetConcMgPerMlList: [4, 5, 8, 10],
            diluentList: ['0.9% sodium chloride'],
            indications: [
                'cellulitis',
                'a soft tissue infection',
                'a bone infection'
            ],
            ageRange: [38, 80],
            weightRange: [45, 88]
        },
        {
            drug: 'aciclovir',
            vialMg: 500,
            vialLabel: '500 mg',
            reconstitutionMl: 10,
            doseMgPerKgList: [5, 10],
            targetConcMgPerMlList: [4, 5, 7.5],
            diluentList: ['0.9% sodium chloride'],
            indications: [
                'viral encephalitis',
                'a shingles infection',
                'chronic meningitis'
            ],
            ageRange: [55, 88],
            weightRange: [45, 92]
        },
        {
            drug: 'aciclovir',
            vialMg: 250,
            vialLabel: '250 mg',
            reconstitutionMl: 10,
            doseMgPerKgList: [5, 10],
            targetConcMgPerMlList: [4, 5],
            diluentList: ['0.9% sodium chloride'],
            indications: [
                'a shingles infection',
                'sepsis',
                'viral encephalitis'
            ],
            ageRange: [60, 90],
            weightRange: [40, 85]
        },
        {
            drug: 'ganciclovir',
            vialMg: 500,
            vialLabel: '500 mg',
            reconstitutionMl: 10,
            doseMgPerKgList: [5],
            targetConcMgPerMlList: [2, 2.5, 5],
            diluentList: ['0.9% sodium chloride'],
            indications: [
                'CMV infection',
                'a CMV infection'
            ],
            ageRange: [45, 80],
            weightRange: [42, 85]
        },
        {
            drug: 'amoxicillin',
            vialMg: 1000,
            vialLabel: '1 g',
            reconstitutionMl: 20,
            doseMgPerKgList: [25, 50],
            targetConcMgPerMlList: [10, 15, 20],
            diluentList: ['0.9% sodium chloride'],
            indications: [
                'severe sepsis',
                'pneumonia',
                'meningitis'
            ],
            ageRange: [45, 84],
            weightRange: [50, 95]
        },
        {
            drug: 'amoxicillin',
            vialMg: 500,
            vialLabel: '500 mg',
            reconstitutionMl: 10,
            doseMgPerKgList: [25, 50],
            targetConcMgPerMlList: [5, 10, 15],
            diluentList: ['0.9% sodium chloride'],
            indications: [
                'pneumonia',
                'sepsis',
                'a respiratory tract infection'
            ],
            ageRange: [42, 82],
            weightRange: [48, 90]
        },
        {
            drug: 'cefuroxime',
            vialMg: 750,
            vialLabel: '750 mg',
            reconstitutionMl: 15,
            doseMgPerKgList: [25, 50],
            targetConcMgPerMlList: [5, 7.5, 10],
            diluentList: ['0.9% sodium chloride'],
            indications: [
                'a soft tissue infection',
                'severe pneumonia',
                'a urinary tract infection'
            ],
            ageRange: [40, 84],
            weightRange: [48, 92]
        },
        {
            drug: 'clarithromycin',
            vialMg: 500,
            vialLabel: '500 mg',
            reconstitutionMl: 10,
            doseMgPerKgList: [7.5],
            targetConcMgPerMlList: [2, 2.5],
            diluentList: ['5% glucose', '0.9% sodium chloride'],
            indications: [
                'severe pneumonia',
                'a respiratory tract infection'
            ],
            ageRange: [50, 85],
            weightRange: [50, 95]
        },
        {
            drug: 'teicoplanin',
            vialMg: 400,
            vialLabel: '400 mg',
            reconstitutionMl: 3,
            doseMgPerKgList: [6, 12, 15],
            targetConcMgPerMlList: [4, 5, 6, 8],
            diluentList: ['0.9% sodium chloride'],
            indications: [
                'endocarditis',
                'a bone infection',
                'sepsis'
            ],
            ageRange: [35, 82],
            weightRange: [45, 92]
        },
        {
            drug: 'cefotaxime',
            vialMg: 1000,
            vialLabel: '1 g',
            reconstitutionMl: 10,
            doseMgPerKgList: [25, 50],
            targetConcMgPerMlList: [10, 15, 20],
            diluentList: ['0.9% sodium chloride'],
            indications: [
                'meningitis',
                'severe sepsis',
                'pneumonia'
            ],
            ageRange: [45, 85],
            weightRange: [48, 95]
        },
        {
            drug: 'ceftazidime',
            vialMg: 1000,
            vialLabel: '1 g',
            reconstitutionMl: 10,
            doseMgPerKgList: [30, 50],
            targetConcMgPerMlList: [5, 10, 15],
            diluentList: ['0.9% sodium chloride'],
            indications: [
                'a urinary tract infection',
                'pneumonia',
                'bacteraemia'
            ],
            ageRange: [45, 85],
            weightRange: [48, 92]
        },
        {
            drug: 'daptomycin',
            vialMg: 500,
            vialLabel: '500 mg',
            reconstitutionMl: 10,
            doseMgPerKgList: [4, 6, 8, 10],
            targetConcMgPerMlList: [3, 4, 5, 10],
            diluentList: ['0.9% sodium chloride'],
            indications: [
                'bacteraemia',
                'a complicated skin infection',
                'endocarditis'
            ],
            ageRange: [45, 85],
            weightRange: [48, 95]
        }
    ];

    const sexes = [
        { noun: 'man', pronoun: 'his' },
        { noun: 'woman', pronoun: 'her' }
    ];

    const dp = typeof roundToDecimalPlaces === 'number' ? roundToDecimalPlaces : 0;

    let profile, sex, age, weightKg, mgPerKg, targetConc, diluent, indication;
    let doseMg, reconVolMl, totalFinalVolMl, exactDiluentMl, roundedAnswer;

    while (true) {
        profile = profiles[getRandomInt(0, profiles.length - 1)];
        sex = sexes[getRandomInt(0, sexes.length - 1)];
        age = getRandomInt(profile.ageRange[0], profile.ageRange[1]);
        weightKg = getRandomInt(profile.weightRange[0], profile.weightRange[1]);

        if (profile.doseMgPerKgRange) {
            mgPerKg = getRandomInt(profile.doseMgPerKgRange[0], profile.doseMgPerKgRange[1]);
        } else {
            mgPerKg = profile.doseMgPerKgList[getRandomInt(0, profile.doseMgPerKgList.length - 1)];
        }

        targetConc = profile.targetConcMgPerMlList[getRandomInt(0, profile.targetConcMgPerMlList.length - 1)];
        diluent = profile.diluentList[getRandomInt(0, profile.diluentList.length - 1)];
        indication = profile.indications[getRandomInt(0, profile.indications.length - 1)];

        doseMg = roundTo(weightKg * mgPerKg, 2);
        reconVolMl = roundTo((doseMg / profile.vialMg) * profile.reconstitutionMl, 3);
        totalFinalVolMl = roundTo(doseMg / targetConc, 3);
        exactDiluentMl = totalFinalVolMl - reconVolMl;

        if (doseMg <= 0 || reconVolMl <= 0 || totalFinalVolMl <= reconVolMl || exactDiluentMl <= 0) {
            continue;
        }

        roundedAnswer = roundTo(exactDiluentMl, dp);
        if (roundedAnswer < 10 || roundedAnswer > 800) {
            continue;
        }

        break;
    }

    const questionPhrasingVariant = getRandomInt(0, 2);
    let askSentence;
    if (questionPhrasingVariant === 0) {
        askSentence = `What is the total number of millilitres of ${diluent} that should be added to the ${profile.drug} for each dose?`;
    } else if (questionPhrasingVariant === 1) {
        askSentence = `What is the total volume of ${diluent} that should be added for each dose?`;
    } else {
        askSentence = `How many millilitres of ${diluent} should be added for each dose?`;
    }

    const question_text =
        `A ${age}-year-old ${sex.noun} weighing ${weightKg} kg is prescribed ${profile.drug} ` +
        `${mgPerKg} mg/kg for ${indication}. You have ${profile.vialLabel} vials available which are ` +
        `reconstituted with ${profile.reconstitutionMl} mL of water for injection and then further diluted ` +
        `to a ${targetConc} mg/mL infusion with ${diluent}. ${askSentence} Give your answer as a whole number.`;

    const formattedDose = formatNumberWithCommas(doseMg);
    const formattedVial = formatNumberWithCommas(profile.vialMg);
    const formattedReconVol = roundTo(reconVolMl, 3).toString();
    const formattedFinalVol = roundTo(totalFinalVolMl, 2).toString();
    const formattedExactDiluent = roundTo(exactDiluentMl, 2).toString();
    const formattedAnswer = roundedAnswer.toString();

    const solution_text =
        `**Step 1: Dose (Need)** <br />` +
        `${weightKg} kg x ${mgPerKg} mg/kg = ${formattedDose} mg <br />` +
        `<br />` +
        `**Step 2: Calculate volume of reconstituted drug** <br />` +
        `Using \\( \\frac{\\text{Need}}{\\text{Have}} \\times \\text{Supplied In} \\): <br />` +
        `\\( \\frac{${formattedDose} \\text{ mg}}{${formattedVial} \\text{ mg}} \\times ${profile.reconstitutionMl} \\text{ mL} = ${formattedReconVol} \\text{ mL} \\) <br />` +
        `<br />` +
        `**Step 3: Calculate total final volume of infusion** <br />` +
        `Using \\( \\frac{\\text{Need}}{\\text{Have}} \\times \\text{Supplied In} \\): <br />` +
        `\\( \\frac{${formattedDose} \\text{ mg}}{${targetConc} \\text{ mg}} \\times 1 \\text{ mL} = ${formattedFinalVol} \\text{ mL} \\) <br />` +
        `<br />` +
        `**Step 4: Calculate volume of ${diluent} to add** <br />` +
        `${formattedFinalVol} mL - ${formattedReconVol} mL = ${formattedExactDiluent} mL <br />` +
        `<br />` +
        `**Answer:** ${formattedAnswer}`;

    return {
        id: q_id,
        question: question_text,
        answer: roundedAnswer,
        solution: solution_text
    };
}
window.CurrentTestGenerators.push(generateInfusionDilutionVolume);


function generateHalfLifeTherapeuticRange(q_id, roundToDecimalPlaces) {
    const profiles = [
        {
            drug: 'theophylline',
            unit: 'mg/L',
            rangeLow: 10,
            rangeHigh: 20,
            halfLivesList: [6, 7, 8, 9, 10],
            currentLevels: [24, 28, 30, 32, 34, 36, 40, 42, 44, 45, 48, 50, 56, 60, 64, 72],
            formulations: [
                'theophylline 400 mg m/r tablets (Uniphyllin Continus ®)',
                'theophylline 200 mg m/r tablets',
                'modified-release theophylline tablets',
                'aminophylline infusion'
            ],
            rangePhrases: [
                'The therapeutic range for satisfactory bronchodilation is 10-20 mg/L.',
                'The therapeutic range for theophylline is 10-20 mg/L.',
                'The target therapeutic range is 10-20 mg/L.'
            ]
        },
        {
            drug: 'gentamicin',
            unit: 'mg/L',
            rangeLow: 5,
            rangeHigh: 10,
            halfLivesList: [2, 3, 4, 5],
            currentLevels: [14, 16, 18, 20, 22, 24, 26, 28, 30, 32, 34, 36, 40],
            formulations: [
                'gentamicin 160 mg injection',
                'gentamicin 240 mg IV infusion',
                'gentamicin injection'
            ],
            rangePhrases: [
                'The therapeutic range for this patient is 5-10 mg/L.',
                'The target range is 5-10 mg/L.',
                'The target therapeutic range is 5-10 mg/L.'
            ]
        },
        {
            drug: 'digoxin',
            unit: 'microg/L',
            rangeLow: 0.8,
            rangeHigh: 2,
            rangeDisplay: '0.8 - 2.0 microg/L',
            halfLivesList: [30, 36, 40, 45, 48],
            currentLevels: [2.4, 2.8, 3.0, 3.2, 3.6, 4.0, 4.2, 4.4, 4.8, 5.2, 5.6, 6.0],
            formulations: [
                'digoxin 250 microgram tablets (Lanoxin ®)',
                'digoxin 125 microgram tablets',
                'digoxin tablets',
                'digoxin elixir'
            ],
            rangePhrases: [
                'The normal therapeutic range for digoxin is 0.8-2 microg/L.',
                'The normal range is 0.8-2 microg/L.',
                'The therapeutic range is 0.8-2 microg/L.'
            ]
        },
        {
            drug: 'vancomycin',
            unit: 'mg/L',
            rangeLow: 10,
            rangeHigh: 15,
            halfLivesList: [5, 6, 7, 8, 10],
            currentLevels: [22, 24, 26, 28, 30, 32, 36, 40, 44, 48, 50, 52, 56, 60],
            formulations: [
                'vancomycin 1 g IV infusion',
                'vancomycin infusion',
                'vancomycin 500 mg IV infusion'
            ],
            rangePhrases: [
                'The normal therapeutic range for this patient is 10-15 mg/L.',
                'The therapeutic range is 10-15 mg/L.',
                'The target therapeutic range is 10-15 mg/L.'
            ]
        },
        {
            drug: 'phenytoin',
            unit: 'mg/L',
            rangeLow: 10,
            rangeHigh: 20,
            halfLivesList: [16, 18, 20, 22, 24, 30],
            currentLevels: [24, 28, 30, 32, 36, 40, 44, 48, 52, 56, 60, 64, 72, 80],
            formulations: [
                'phenytoin 300 mg capsules (Epanutin ®)',
                'phenytoin capsules',
                'phenytoin oral suspension'
            ],
            rangePhrases: [
                'The therapeutic range for phenytoin is 10-20 mg/L.',
                'The target therapeutic range is 10-20 mg/L.'
            ]
        },
        {
            drug: 'carbamazepine',
            unit: 'mg/L',
            rangeLow: 4,
            rangeHigh: 12,
            halfLivesList: [10, 12, 14, 15, 16, 18],
            currentLevels: [16, 18, 20, 22, 24, 28, 30, 32, 36, 40, 44, 48],
            formulations: [
                'carbamazepine 200 mg tablets (Tegretol ®)',
                'carbamazepine 400 mg m/r tablets',
                'carbamazepine tablets'
            ],
            rangePhrases: [
                'The therapeutic range for carbamazepine is 4-12 mg/L.',
                'The target therapeutic range is 4-12 mg/L.'
            ]
        },
        {
            drug: 'lithium',
            unit: 'mmol/L',
            rangeLow: 0.6,
            rangeHigh: 1.2,
            rangeDisplay: '0.6 - 1.2 mmol/L',
            halfLivesList: [18, 20, 24, 28, 30],
            currentLevels: [1.6, 1.8, 2.0, 2.2, 2.4, 2.8, 3.2, 3.6, 4.0, 4.4],
            formulations: [
                'lithium 400 mg tablets (Priadel ®)',
                'lithium carbonate m/r tablets',
                'lithium tablets'
            ],
            rangePhrases: [
                'The therapeutic range for lithium is 0.6-1.2 mmol/L.',
                'The target therapeutic range is 0.6-1.2 mmol/L.'
            ]
        },
        {
            drug: 'valproate',
            unit: 'mg/L',
            rangeLow: 50,
            rangeHigh: 100,
            halfLivesList: [10, 12, 14, 15, 16, 18],
            currentLevels: [120, 140, 160, 180, 200, 220, 240, 260, 280, 300, 320, 340, 360, 400],
            formulations: [
                'sodium valproate 500 mg tablets (Epilim ®)',
                'sodium valproate gastro-resistant tablets',
                'sodium valproate oral solution'
            ],
            rangePhrases: [
                'The therapeutic range for valproate is 50-100 mg/L.',
                'The range is 50-100 mg/L.',
                'The target therapeutic range is 50-100 mg/L.'
            ]
        },
        {
            drug: 'salicylate',
            unit: 'mg/L',
            rangeLow: 150,
            rangeHigh: 300,
            halfLivesList: [6, 8, 10, 12, 15, 18, 20],
            currentLevels: [360, 400, 450, 480, 500, 600, 720, 800, 900, 1000],
            formulations: null,
            rangePhrases: [
                'The therapeutic range for salicylate is 150-300 mg/L.',
                'The target therapeutic range is 150-300 mg/L.'
            ]
        },
        {
            drug: 'phenobarbital',
            unit: 'mg/L',
            rangeLow: 15,
            rangeHigh: 40,
            halfLivesList: [60, 72, 80, 90, 100],
            currentLevels: [50, 56, 60, 64, 70, 72, 80, 84, 96, 100, 120, 140, 160],
            formulations: [
                'phenobarbital 60 mg tablets',
                'phenobarbital 30 mg tablets',
                'phenobarbital tablets'
            ],
            rangePhrases: [
                'The therapeutic range for phenobarbital is 15-40 mg/L.',
                'The target therapeutic range is 15-40 mg/L.'
            ]
        }
    ];

    const sampleContextVariants = [
        { prefix: "A {age}-year-old patient's most recent blood level, taken {hours} hours after administration of the last dose of {formulation}, shows a plasma concentration of {level} {unit}.", usesFormulation: true },
        { prefix: "A {age}-year-old patient's most recent blood level, taken after a dose of {formulation}, shows a plasma concentration of {level} {unit}.", usesFormulation: true },
        { prefix: "A {age}-year-old patient's most recent blood level, taken after administration of {formulation}, shows a plasma concentration of {level} {unit}.", usesFormulation: true },
        { prefix: "A {age}-year-old patient's most recent blood level shows a {drug} concentration of {level} {unit}.", usesFormulation: false },
        { prefix: "A {age}-year-old patient's blood test shows a {drug} concentration of {level} {unit}.", usesFormulation: false },
        { prefix: "A {age}-year-old patient's {drug} level is measured at {level} {unit}.", usesFormulation: false },
        { prefix: "A patient's {drug} level, taken after clinical review, is {level} {unit}.", usesFormulation: false }
    ];

    const endingPhrases = [
        'How many hours would pass before the patient\'s {drug} plasma levels appear within the normal range? Round your answer to the nearest full half-life.',
        'How many hours would pass before the patient\'s {drug} plasma levels appear within the therapeutic range? Round your answer to the nearest full half-life.',
        'How many hours would pass before the patient\'s {drug} levels appear within the normal range? Round your answer to the nearest full half-life.'
    ];

    const dp = typeof roundToDecimalPlaces === 'number' ? roundToDecimalPlaces : 0;

    let profile, age, halfLifeHr, initialLevel, variant, formulation, rangePhrase, endingTemplate;
    let steps, reachedWithinRange, totalHours, roundedAnswer;

    while (true) {
        profile = profiles[getRandomInt(0, profiles.length - 1)];
        age = getRandomInt(38, 88);
        halfLifeHr = profile.halfLivesList[getRandomInt(0, profile.halfLivesList.length - 1)];
        initialLevel = profile.currentLevels[getRandomInt(0, profile.currentLevels.length - 1)];

        const validVariants = profile.formulations
            ? sampleContextVariants
            : sampleContextVariants.filter(v => !v.usesFormulation);
        variant = validVariants[getRandomInt(0, validVariants.length - 1)];
        formulation = profile.formulations
            ? profile.formulations[getRandomInt(0, profile.formulations.length - 1)]
            : '';
        rangePhrase = profile.rangePhrases[getRandomInt(0, profile.rangePhrases.length - 1)];
        endingTemplate = endingPhrases[getRandomInt(0, endingPhrases.length - 1)];

        steps = [];
        reachedWithinRange = false;
        let current = initialLevel;

        for (let n = 1; n <= 5; n++) {
            current = roundTo(current / 2, 4);
            const inRange = current >= profile.rangeLow && current <= profile.rangeHigh;
            const belowRange = current < profile.rangeLow;
            steps.push({
                n: n,
                value: current,
                inRange: inRange,
                belowRange: belowRange
            });
            if (inRange || belowRange) {
                reachedWithinRange = inRange;
                break;
            }
        }

        if (!reachedWithinRange || steps.length < 1 || steps.length > 4) {
            continue;
        }

        const chosenHalfLives = steps.length;
        totalHours = chosenHalfLives * halfLifeHr;
        roundedAnswer = roundTo(totalHours, dp);

        if (roundedAnswer <= 0 || roundedAnswer > 500) {
            continue;
        }

        break;
    }

    const postDoseHours = [4, 5, 6, 8, 12, 24][getRandomInt(0, 5)];
    const levelStr = formatNumberWithCommas(initialLevel);
    const rangeStr = profile.rangeDisplay || `${profile.rangeLow} - ${profile.rangeHigh} ${profile.unit}`;

    const introSentence = variant.prefix
        .replace('{age}', age.toString())
        .replace('{hours}', postDoseHours.toString())
        .replace('{formulation}', formulation)
        .replace('{drug}', profile.drug)
        .replace('{level}', levelStr)
        .replace('{unit}', profile.unit);

    const endingSentence = endingTemplate.replace('{drug}', profile.drug);

    const question_text =
        `${introSentence} ${rangePhrase} ` +
        `The half-life of ${profile.drug} is approximately ${halfLifeHr} hours. ` +
        `${endingSentence}`;

    const stepLines = steps.map(s => {
        const valFormatted = roundTo(s.value, 2).toString();
        const label = s.n === 1 ? '1 half-life' : `${s.n} half-lives`;
        if (s.inRange) {
            return `After ${label}: ${valFormatted} ${profile.unit} (Within the ${rangeStr} range) <br />`;
        }
        if (s.belowRange) {
            return `After ${label}: ${valFormatted} ${profile.unit} (Below the ${rangeStr} range; nearest half-life to target range) <br />`;
        }
        return `After ${label}: ${valFormatted} ${profile.unit} (Still above range) <br />`;
    }).join('');

    const countHL = steps.length;
    const hlWord = countHL === 1 ? '1 half-life' : `${countHL} half-lives`;
    const answerFormatted = formatNumberWithCommas(roundedAnswer);

    const solution_text =
        `**Step 1: Identify Target Range (Need)** <br />` +
        `Current level: ${levelStr} ${profile.unit} <br />` +
        `Therapeutic range: ${rangeStr} <br />` +
        `<br />` +
        `**Step 2: Calculate half-lives to reach target** <br />` +
        `Initial level: ${levelStr} ${profile.unit} <br />` +
        stepLines +
        `<br />` +
        `**Step 3: Calculate total time** <br />` +
        `${hlWord} x ${halfLifeHr} hours = ${answerFormatted} hours <br />` +
        `<br />` +
        `**Answer:** ${answerFormatted}`;

    return {
        id: q_id,
        question: question_text,
        answer: roundedAnswer,
        solution: solution_text
    };
}
window.CurrentTestGenerators.push(generateHalfLifeTherapeuticRange);


window.CurrentTestGenerators.push(function () {
  const round = (val, decimals = 4) =>
    typeof roundTo === "function"
      ? roundTo(val, decimals)
      : Number(val.toFixed(decimals));

  const formatNum = (val, decimals = 2) => {
    const clean = Number(round(val, decimals).toString());
    return typeof formatNumberWithCommas === "function"
      ? formatNumberWithCommas(clean)
      : clean.toString();
  };

  const randInt = (min, max) =>
    Math.floor(Math.random() * (max - min + 1)) + min;

  const pick = (arr) => arr[randInt(0, arr.length - 1)];

  // Algorithmic patient & clinical parameters
  const age = randInt(20, 88);
  const sex = pick(["man", "woman", "lady"]);
  const weightKg = randInt(42, 110);

  // Concentration % w/v (g per 100 mL): 5%, 10%, or 20%
  const concentrationPct = pick([5, 10, 10, 20]);
  const gramsPer100mL = concentrationPct;

  // Dose in g/kg (0.20 to 0.80 in 0.05 g/kg steps)
  const dosePerKg = round(randInt(4, 16) * 0.05, 2);
  const totalDoseG = round(weightKg * dosePerKg, 4);
  const totalVolumeML = round((totalDoseG / gramsPer100mL) * 100, 4);

  // Weighted timed phase count: 3 phases as the norm (~70%), with occasional 1 (~10%) or 2 (~20%) timed phases
  const phaseRoll = randInt(1, 10);
  const numTimedPhases = phaseRoll === 1 ? 1 : phaseRoll <= 3 ? 2 : 3;

  let timedPhases = [];
  let rFinal = 0;
  let attempts = 0;

  while (attempts < 80) {
    attempts++;
    const durationsMin = [];
    for (let i = 0; i < numTimedPhases; i++) {
      if (numTimedPhases === 1) {
        durationsMin.push(pick([30, 45, 60, 90]));
      } else if (i === 0) {
        durationsMin.push(pick([15, 30, 45, 90]));
      } else {
        durationsMin.push(pick([15, 30, 45, 60, 90]));
      }
    }

    const rates = [];
    let currentRate = round(pick([0.5, 0.6, 0.8, 1.0, 1.2, 1.5]), 2);
    rates.push(currentRate);

    for (let i = 1; i < numTimedPhases; i++) {
      currentRate = round(currentRate * pick([1.5, 2.0, 2.5]), 2);
      rates.push(currentRate);
    }

    rFinal = round(Math.max(currentRate + 1.5, currentRate * pick([1.25, 1.5, 2.0])), 1);

    timedPhases = durationsMin.map((mins, idx) => {
      const hours = round(mins / 60, 4);
      const rateMlKgHr = rates[idx];
      const volML = round(rateMlKgHr * weightKg * hours, 4);
      return {
        phaseNum: idx + 1,
        mins,
        hours,
        rateMlKgHr,
        volML
      };
    });

    const phaseVolumeSum = round(
      timedPhases.reduce((acc, p) => acc + p.volML, 0),
      4
    );
    const remainingVolML = round(totalVolumeML - phaseVolumeSum, 4);
    const finalRateMlHr = round(rFinal * weightKg, 4);
    const remainderMins = round((remainingVolML / finalRateMlHr) * 60, 4);

    if (
      remainingVolML >= totalVolumeML * 0.1 &&
      remainderMins >= 5 &&
      remainderMins <= 360
    ) {
      break;
    }
  }

  const phaseVolumeSum = round(
    timedPhases.reduce((acc, p) => acc + p.volML, 0),
    4
  );
  const remainingVolML = round(totalVolumeML - phaseVolumeSum, 4);
  const finalRateMlHr = round(rFinal * weightKg, 4);
  const remainderMins = round((remainingVolML / finalRateMlHr) * 60, 4);

  const timedMinutesSum = timedPhases.reduce((acc, p) => acc + p.mins, 0);
  const exactTotalMins = round(timedMinutesSum + remainderMins, 4);
  const answer = Math.ceil(exactTotalMins);

  const phaseClauses = timedPhases.map((p, idx) => {
    const prefix = idx === 0 ? "set at" : "then";
    return `${prefix} ${formatNum(p.rateMlKgHr, 1)} mL/kg/hr for ${p.mins} mins`;
  });

  const question =
    `A ${age}-year-old ${sex} weighing ${weightKg} kg is prescribed an infusion of Immunoglobulin ${concentrationPct}% at a dose of ${formatNum(dosePerKg, 2)} g/kg. ` +
    `The infusion rate is ${phaseClauses.join(", ")}, ` +
    `and finally ${formatNum(rFinal, 1)} mL/kg/hr for the remainder of the infusion. ` +
    `What is the total infusion duration in minutes? Round your answer up to the nearest whole minute.`;

  const phaseSolutionLines = timedPhases.map(
    (p) =>
      `Phase ${p.phaseNum} (${p.mins} mins): ${formatNum(p.rateMlKgHr, 1)} mL/kg/hr × ${weightKg} kg × ${formatNum(p.hours, 2)} hr = ${formatNum(p.volML, 2)} mL <br />`
  );

  const durationAdditionStr = timedPhases.map((p) => p.mins).join(" + ");

  const solution = [
    `**Step 1: Dose (Need)** <br />`,
    `Total drug needed: ${weightKg} kg × ${formatNum(dosePerKg, 2)} g/kg = ${formatNum(totalDoseG, 2)} g <br />`,
    `<br />`,
    `**Step 2: Total Volume (Supplied In)** <br />`,
    `Immunoglobulin ${concentrationPct}% supplies ${gramsPer100mL} g per 100 mL. Using \\( \\frac{\\text{Need}}{\\text{Have}} \\times \\text{Supplied In} \\): <br />`,
    `\\( \\frac{${formatNum(totalDoseG, 2)} \\text{ g}}{${gramsPer100mL} \\text{ g}} \\times 100 \\text{ mL} = ${formatNum(totalVolumeML, 2)} \\text{ mL} \\) <br />`,
    `<br />`,
    `**Step 3: Volume delivered in timed phases** <br />`,
    ...phaseSolutionLines,
    `Total volume delivered in timed phases = ${formatNum(phaseVolumeSum, 2)} mL <br />`,
    `<br />`,
    `**Step 4: Remainder duration and total time** <br />`,
    `Remaining volume: ${formatNum(totalVolumeML, 2)} mL − ${formatNum(phaseVolumeSum, 2)} mL = ${formatNum(remainingVolML, 2)} mL <br />`,
    `Final rate: ${formatNum(rFinal, 1)} mL/kg/hr × ${weightKg} kg = ${formatNum(finalRateMlHr, 1)} mL/hr <br />`,
    `Remainder time: \\( \\frac{${formatNum(remainingVolML, 2)} \\text{ mL}}{${formatNum(finalRateMlHr, 1)} \\text{ mL/hr}} \\times 60 \\text{ mins} = ${formatNum(remainderMins, 3)} \\text{ mins} \\) <br />`,
    `Total duration: ${durationAdditionStr} + ${formatNum(remainderMins, 3)} = ${formatNum(exactTotalMins, 3)} mins <br />`,
    `Rounding up to the nearest whole minute gives ${answer} mins. <br />`,
    `<br />`,
    `**Answer:** ${answer}`
  ].join("\n");

  return {
    question,
    answer,
    solution
  };
});


window.CurrentTestGenerators = window.CurrentTestGenerators || [];

window.CurrentTestGenerators.push(function () {
  function pick(arr) {
    return arr[getRandomInt(0, arr.length - 1)];
  }

  const drugs = [
    { name: 'Venofer®', indications: ['iron deficiency anaemia', 'pre-operative anaemia', 'anaemia prior to surgery'] },
    { name: 'iron sucrose injection', indications: ['iron deficiency anaemia', 'chronic anaemia'] },
    { name: 'a generic iron injection', indications: ['iron deficiency', 'anaemia management before surgery'] },
    { name: 'an injectable antibiotic', indications: ['a moderate-to-severe infection', 'a deep-seated infection'] },
    { name: 'an anti-inflammatory injection', indications: ['post-operative pain', 'acute inflammation'] },
    { name: 'a diuretic injection', indications: ['fluid retention', 'oedema management'] },
    { name: 'a high-potency vitamin injection', indications: ['correcting a deficiency', 'nutritional support'] }
  ];

  const stockOptions = [
    { conc: 10, ml: 4 },
    { conc: 10, ml: 5 },
    { conc: 15, ml: 5 },
    { conc: 15, ml: 10 },
    { conc: 20, ml: 2 },
    { conc: 20, ml: 5 },
    { conc: 25, ml: 2 },
    { conc: 25, ml: 4 },
    { conc: 30, ml: 1 },
    { conc: 30, ml: 5 },
    { conc: 40, ml: 2.5 },
    { conc: 40, ml: 5 },
    { conc: 50, ml: 2 },
    { conc: 50, ml: 10 },
    { conc: 80, ml: 1 },
    { conc: 100, ml: 1 }
  ];

  const freqWeekWords = {
    1: 'once a week',
    2: 'twice a week',
    3: 'three times a week',
    4: 'four times a week'
  };

  const freqDayWords = {
    1: 'once daily',
    2: 'twice a day',
    3: 'three times a day',
    4: 'four times a day'
  };

  let drug = drugs[0];
  let indication = '';
  let concMgPerMl = 20;
  let vialMl = 5;
  let mgPerVial = 100;
  let doseMg = 100;
  let isDaily = false;
  let freqCount = 1;
  let periodCount = 1;
  let periodLabel = 'week';
  let freqPhrase = '';
  let totalDoses = 1;
  let totalMgNeeded = 100;
  let answer = 1;

  for (let attempt = 0; attempt < 500; attempt++) {
    drug = pick(drugs);
    indication = pick(drug.indications);
    const stock = pick(stockOptions);
    concMgPerMl = stock.conc;
    vialMl = stock.ml;
    mgPerVial = roundTo(concMgPerMl * vialMl, 2);

    doseMg = getRandomInt(20, 500);
    doseMg = doseMg < 100 ? roundToNearestIncrement(doseMg, 10) : roundToNearestIncrement(doseMg, 25);

    isDaily = getRandomInt(0, 1) === 1;
    freqCount = getRandomInt(1, 4);

    if (isDaily) {
      periodCount = getRandomInt(1, 10);
      periodLabel = periodCount === 1 ? 'day' : 'days';
      freqPhrase = freqDayWords[freqCount];
    } else {
      periodCount = getRandomInt(1, 8);
      periodLabel = periodCount === 1 ? 'week' : 'weeks';
      freqPhrase = freqWeekWords[freqCount];
    }

    totalDoses = freqCount * periodCount;
    totalMgNeeded = roundTo(totalDoses * doseMg, 2);

    if (mgPerVial > 0 && totalMgNeeded % mgPerVial === 0) {
      answer = totalMgNeeded / mgPerVial;
      if (answer >= 1) {
        break;
      }
    }
  }

  const age = getRandomInt(18, 92);
  const weightKg = getRandomInt(45, 110);
  const courseText = `${periodCount}-${isDaily ? 'day' : 'week'} course`;

  const templates = [
    `A ${age}-year-old patient weighing ${weightKg} kg is prescribed ${drug.name} for ${indication}. The dose is ${doseMg} mg ${freqPhrase} for ${periodCount} ${periodLabel}. The medication is available as ${concMgPerMl} mg/mL in ${vialMl} mL vials. How many vials should be supplied to complete the ${courseText}? Give your answer as a whole number.`,
    `A patient aged ${age} with a weight of ${weightKg} kg requires ${drug.name} for ${indication}. They are prescribed ${doseMg} mg ${freqPhrase} over ${periodCount} ${periodLabel}. Stock is supplied in ${vialMl} mL vials at a concentration of ${concMgPerMl} mg/mL. How many vials are needed for the full ${courseText}? Give your answer as a whole number.`,
    `A ${age}-year-old patient weighing ${weightKg} kg is to receive ${drug.name} for ${indication} at a dose of ${doseMg} mg ${freqPhrase} for ${periodCount} ${periodLabel}. Available stock is ${concMgPerMl} mg/mL in ${vialMl} mL vials. How many vials should be dispensed to complete the ${courseText}? Give your answer as a whole number.`
  ];

  const question = pick(templates);

  const doseLine = isDaily
    ? `Doses per day: ${freqCount} <br />\nTotal doses: ${formatNumberWithCommas(freqCount)} doses x ${formatNumberWithCommas(periodCount)} ${periodLabel} = ${formatNumberWithCommas(totalDoses)} doses <br />`
    : `Total doses: ${formatNumberWithCommas(freqCount)} doses per week x ${formatNumberWithCommas(periodCount)} ${periodLabel} = ${formatNumberWithCommas(totalDoses)} doses <br />`;

  const solution = [
    `**Step 1: Dose (Need)** <br />`,
    doseLine,
    `Total mg needed: ${formatNumberWithCommas(totalDoses)} doses x ${formatNumberWithCommas(doseMg)} mg = ${formatNumberWithCommas(totalMgNeeded)} mg <br />`,
    `<br />`,
    `**Step 2: Total amount per vial (Have)** <br />`,
    `Using \\( \\text{Concentration} \\times \\text{Supplied In} \\): <br />`,
    `${formatNumberWithCommas(concMgPerMl)} mg/mL x ${vialMl} mL = ${formatNumberWithCommas(mgPerVial)} mg per vial <br />`,
    `<br />`,
    `**Step 3: Calculate total vials** <br />`,
    `Total vials = \\( \\frac{${formatNumberWithCommas(totalMgNeeded)} \\text{ mg}}{${formatNumberWithCommas(mgPerVial)} \\text{ mg}} = ${formatNumberWithCommas(answer)} \\text{ vials} \\) <br />`,
    `<br />`,
    `**Answer:** ${answer}`
  ].join('\n');

  return {
    question,
    answer,
    solution
  };
});



window.CurrentTestGenerators.push(function () {
  function pick(arr) {
    return arr[getRandomInt(0, arr.length - 1)];
  }

  const medicines = [
    { name: 'co-amoxiclav oral suspension', unit: 'mg', dosePerKg: [7.5, 10, 15, 20] },
    { name: 'cephalexin oral suspension', unit: 'mg', dosePerKg: [12.5, 15, 25] },
    { name: 'azithromycin oral suspension', unit: 'mg', dosePerKg: [5, 10, 12] },
    { name: 'nystatin oral suspension', unit: 'micrograms', dosePerKg: [50, 100, 150, 200] },
    { name: 'midazolam oromucosal solution', unit: 'mg', dosePerKg: [0.1, 0.2, 0.3] },
    { name: 'leVetiracetam oral solution', unit: 'mg', dosePerKg: [10, 15, 20] },
    { name: 'baclofen oral liquid', unit: 'mg', dosePerKg: [0.25, 0.5, 0.75] },
    { name: 'lactulose oral solution', unit: 'mg', dosePerKg: [25, 40, 50] }
  ];

  const indications = [
    'an acute respiratory tract infection',
    'a urinary tract infection',
    'post-operative discomfort',
    'managing oral candidiasis',
    'controlling focal seizures',
    'spasticity management',
    'a soft-tissue infection',
    'symptom relief on the ward'
  ];

  const stockPool = [
    { have: 50, inMl: 1 },
    { have: 100, inMl: 1 },
    { have: 125, inMl: 5 },
    { have: 200, inMl: 5 },
    { have: 250, inMl: 5 },
    { have: 40, inMl: 2 },
    { have: 60, inMl: 3 },
    { have: 300, inMl: 10 }
  ];

  const frequencies = [
    'once daily',
    'twice daily',
    'three times a day',
    'four times a day',
    'every 8 hours',
    'at bedtime'
  ];

  const med = pick(medicines);
  const indication = pick(indications);
  const stock = pick(stockPool);
  const freq = pick(frequencies);
  const dosePerKg = pick(med.dosePerKg);

  const isInfant = getRandomInt(0, 1) === 0;
  let patientLead = '';
  let weightKg = 0;

  if (isInfant) {
    const months = getRandomInt(2, 18);
    patientLead = `A ${months}-month-old ${months <= 9 ? 'baby' : 'infant'}`;
    weightKg = roundTo(getRandomInt(45, 130) / 10, 1);
  } else {
    const years = getRandomInt(1, 11);
    patientLead = `A ${years}-year-old child`;
    weightKg = roundTo(getRandomInt(90, 360) / 10, 1);
  }

  const dp = getRandomInt(1, 2);
  const dpText = dp === 1 ? 'one decimal place' : 'two decimal places';

  const rawDose = roundTo(weightKg * dosePerKg, 4);
  const needInMg = med.unit === 'mg' ? rawDose : roundTo(rawDose / 1000, 6);
  const exactMl = (needInMg / stock.have) * stock.inMl;
  const roundedMl = roundTo(exactMl, dp);
  const answer = roundedMl.toFixed(dp);

  const stockLabel =
    stock.inMl === 1 ? `${stock.have} mg/mL` : `${stock.have} mg/${stock.inMl} mL`;

  const questionTemplates = [
    `${patientLead} weighing ${weightKg} kg is to receive ${med.name} at ${dosePerKg} ${med.unit}/kg ${freq} for ${indication}. Ward stock is supplied as ${stockLabel}. How many millilitres should be given for each dose? Give your answer to ${dpText}.`,
    `A prescription is written for ${patientLead} (weight ${weightKg} kg) for ${med.name} ${dosePerKg} ${med.unit}/kg ${freq} to treat ${indication}. The dispensary holds ${stockLabel}. What volume in millilitres is required per dose? Give your answer to ${dpText}.`,
    `${patientLead} with a body weight of ${weightKg} kg requires ${med.name} ${dosePerKg} ${med.unit}/kg ${freq} for ${indication}. Available stock is ${stockLabel}. Calculate how many millilitres should be administered for each dose. Give your answer to ${dpText}.`
  ];

  const question = pick(questionTemplates);

  const step1 =
    med.unit === 'mg'
      ? [
          `**Step 1: Dose (Need)** <br />`,
          `${weightKg} kg x ${dosePerKg} mg/kg = ${formatNumberWithCommas(roundTo(rawDose, 3))} mg per dose <br />`
        ]
      : [
          `**Step 1: Dose (Need)** <br />`,
          `${weightKg} kg x ${dosePerKg} micrograms/kg = ${formatNumberWithCommas(roundTo(rawDose, 3))} micrograms per dose <br />`,
          `Convert micrograms to mg: ${formatNumberWithCommas(roundTo(rawDose, 3))} / 1,000 = ${roundTo(needInMg, 4)} mg per dose <br />`
        ];

  const roundedNote =
    Math.abs(exactMl - roundedMl) > 1e-6 ? ` (Rounded to ${dpText})` : '';

  const solution = [
    ...step1,
    `<br />`,
    `**Step 2: Using \\( \\frac{\\text{Need}}{\\text{Have}} \\times \\text{Supplied In} \\)** <br />`,
    `\\( \\frac{${roundTo(needInMg, 4)} \\text{ mg}}{${stock.have} \\text{ mg}} \\times ${stock.inMl} \\text{ mL} = ${roundTo(exactMl, 4)} \\text{ mL} \\) <br />`,
    `<br />`,
    `**Answer:** ${answer}${roundedNote}`
  ].join('\n');

  return {
    question,
    answer,
    solution
  };
});



function generateReducingCourseQuestion() {
  const medicines = [
    {
      name: 'prednisolone tablets',
      strengthMg: 5,
      indications: ['an inflammatory flare-up', 'a respiratory exacerbation', 'a chronic inflammatory condition']
    },
    {
      name: 'prednisolone tablets',
      strengthMg: 2.5,
      indications: ['joint inflammation', 'ongoing inflammatory symptoms']
    },
    {
      name: 'dexamethasone tablets',
      strengthMg: 2,
      indications: ['post-treatment inflammation', 'cerebral oedema reduction']
    },
    {
      name: 'hydrocortisone tablets',
      strengthMg: 10,
      indications: ['adrenal tapering support', 'inflammatory symptom control']
    }
  ];

  const intervalDaysPool = [1, 2, 3, 4, 5, 7, 10, 14];

  const med = pick(medicines);
  const indication = pick(med.indications);
  const age = getRandomInt(28, 78);
  const stepDays = pick(intervalDaysPool);
  const dayWord = stepDays === 1 ? 'day' : `${stepDays} days`;

  const useMgDirections = getRandomInt(0, 1) === 1;
  const stepTablets = getRandomInt(1, 3);
  const numPhases = getRandomInt(4, 8);
  const startTablets = stepTablets * numPhases;

  const stepMg = roundTo(stepTablets * med.strengthMg, 2);
  const startMg = roundTo(startTablets * med.strengthMg, 2);

  const phases = [];
  for (let i = 0; i < numPhases; i++) {
    const tabs = startTablets - i * stepTablets;
    const mg = roundTo(tabs * med.strengthMg, 2);
    const subtotal = tabs * stepDays;
    phases.push({ tabs, mg, subtotal });
  }

  const totalTablets = phases.reduce((sum, p) => sum + p.subtotal, 0);
  const answer = totalTablets;

  const startDirection = useMgDirections
    ? `Take ${startMg} mg once daily for ${dayWord}, then reduce the daily dose by ${stepMg} mg every ${dayWord} until finished`
    : `Take ${startTablets} tablets once daily for ${dayWord}, then reduce by ${stepTablets} tablet${stepTablets === 1 ? '' : 's'} every ${dayWord} until finished`;

  const stockClause = useMgDirections
    ? ` The available tablets are ${med.strengthMg} mg strength.`
    : '';

  const templates = [
    `A ${age}-year-old patient is prescribed a reducing course of ${med.name} for ${indication}. The directions state: '${startDirection}'.${stockClause} How many tablets are needed to complete the course? Give your answer as a whole number.`,
    `A ${age}-year-old patient is started on a tapering course of ${med.name} to manage ${indication}. The prescription directions read: '${startDirection}'.${stockClause} What is the total number of tablets that should be supplied? Give your answer as a whole number.`,
    `A patient aged ${age} requires a reducing schedule of ${med.name} for ${indication}. The directions given are: '${startDirection}'.${stockClause} Calculate the total number of tablets required to finish the course. Give your answer as a whole number.`
  ];

  const question = pick(templates);

  const solutionParts = [];

  if (useMgDirections) {
    const convLines = phases.map(
      (p, idx) => `Phase ${idx + 1}: ${p.mg} mg = ${p.tabs} tablet${p.tabs === 1 ? '' : 's'} <br />`
    );
    const phaseLines = phases.map(
      (p, idx) =>
        `Phase ${idx + 1}: ${p.tabs} tablet${p.tabs === 1 ? '' : 's'} x ${stepDays} ${stepDays === 1 ? 'day' : 'days'} = ${p.subtotal} tablets <br />`
    );
    const sumExpr = phases.map((p) => p.subtotal).join(' + ');

    solutionParts.push(
      `**Step 1: Convert mg doses to tablet counts (using ${med.strengthMg} mg tablets)** <br />`,
      ...convLines,
      `<br />`,
      `**Step 2: Breakdown of the reducing phases** <br />`,
      ...phaseLines,
      `<br />`,
      `**Step 3: Calculate total quantity** <br />`,
      `Total = \\( ${sumExpr} = ${formatNumberWithCommas(totalTablets)} \\text{ tablets} \\) <br />`,
      `<br />`,
      `**Answer:** ${answer}`
    );
  } else {
    const phaseLines = phases.map(
      (p, idx) =>
        `Phase ${idx + 1}: ${p.tabs} tablet${p.tabs === 1 ? '' : 's'} x ${stepDays} ${stepDays === 1 ? 'day' : 'days'} = ${p.subtotal} tablets <br />`
    );
    const sumExpr = phases.map((p) => p.subtotal).join(' + ');

    solutionParts.push(
      `**Step 1: Breakdown of the reducing phases** <br />`,
      ...phaseLines,
      `<br />`,
      `**Step 2: Calculate total quantity** <br />`,
      `Total = \\( ${sumExpr} = ${formatNumberWithCommas(totalTablets)} \\text{ tablets} \\) <br />`,
      `<br />`,
      `**Answer:** ${answer}`
    );
  }

  const solution = solutionParts.join('\n');

  return {
    question,
    answer,
    solution
  };
}

function generateReducingDoseQuestion() {
  const regimens = [
    {
      medicine: 'prednisolone tablets',
      strengthMg: 5,
      indications: ['an acute asthma flare', 'inflammatory arthritis', 'chronic inflammatory symptoms'],
      stepTablets: 1,
      daysPerStep: 5
    },
    {
      medicine: 'prednisolone tablets',
      strengthMg: 2.5,
      indications: ['ongoing joint inflammation', 'steroid tapering', 'inflammatory symptoms'],
      stepTablets: 2,
      daysPerStep: 3
    },
    {
      medicine: 'hydrocortisone tablets',
      strengthMg: 10,
      indications: ['adrenal dose reduction', 'post-flare tapering', 'symptom management'],
      stepTablets: 2,
      daysPerStep: 4
    }
  ];

  const regimen = regimens[getRandomInt(0, regimens.length - 1)];
  const indication = regimen.indications[getRandomInt(0, regimen.indications.length - 1)];
  const age = getRandomInt(30, 75);
  const steps = getRandomInt(3, 5);
  const stepTablets = regimen.stepTablets;
  const daysPerStep = regimen.daysPerStep;
  const startTablets = stepTablets * steps;

  const stepMg = roundTo(stepTablets * regimen.strengthMg, 2);
  const startMg = roundTo(startTablets * regimen.strengthMg, 2);

  let currentTablets = startTablets;
  let totalTablets = 0;
  let breakdown = '';

  while (currentTablets >= stepTablets) {
    const currentMg = roundTo(currentTablets * regimen.strengthMg, 2);
    const phaseTablets = currentTablets * daysPerStep;
    totalTablets += phaseTablets;
    breakdown += `\\( ${currentMg} \\text{ mg} \\) (${currentTablets} tablets) daily for ${daysPerStep} days: \\( ${currentTablets} \\times ${daysPerStep} = ${phaseTablets} \\) tablets <br />\n`;
    currentTablets -= stepTablets;
  }

  const question = `A ${age}-year-old patient is prescribed ${regimen.medicine} (${regimen.strengthMg} mg tablets) for ${indication}. They start on ${startMg} mg once daily for ${daysPerStep} days, reducing the daily dose by ${stepMg} mg every ${daysPerStep} days until the course is finished. How many tablets are needed in total? Give your answer as a whole number.`;

  const solution = `**Step 1: Convert mg doses to tablets (${regimen.strengthMg} mg per tablet)** <br />\n` +
    `Starting dose: \\( \\frac{${startMg}}{${regimen.strengthMg}} = ${startTablets} \\text{ tablets daily} \\) <br />\n` +
    `Reduction per step: \\( \\frac{${stepMg}}{${regimen.strengthMg}} = ${stepTablets} \\text{ tablets daily} \\) <br />\n` +
    `<br />\n` +
    `**Step 2: Calculate tablets for each ${daysPerStep}-day stage** <br />\n` +
    breakdown +
    `<br />\n` +
    `**Step 3: Add up all stages** <br />\n` +
    `Total tablets = \\( ${formatNumberWithCommas(totalTablets)} \\) <br />\n` +
    `<br />\n` +
    `**Answer:** ${totalTablets}`;

  return {
    question,
    answer: totalTablets,
    solution
  };
}

window.CurrentTestGenerators.push(generateReducingDoseQuestion);


function generateRenalDosingQuestion(q_id, roundToDecimalPlaces) {
    const schedules = [
        {
            routeText: 'IV infusion',
            askTotalDaily: true,
            bands: [
                { label: '>50', minExclusive: 50, maxInclusive: Infinity, doseMg: 20, freq: 'BD', perDay: 2, avoid: false },
                { label: '25-50', minExclusive: 25, maxInclusive: 50, doseMg: 20, freq: 'OD', perDay: 1, avoid: false },
                { label: '10-24', minExclusive: 10, maxInclusive: 24, doseMg: 10, freq: 'OD', perDay: 1, avoid: false },
                { label: '<10', minExclusive: 5, maxInclusive: 10, doseMg: 5, freq: 'OD', perDay: 1, avoid: false },
                { label: '<5', minExclusive: -Infinity, maxInclusive: 5, doseMg: 0, freq: 'Avoid', perDay: 0, avoid: true }
            ]
        },
        {
            routeText: 'oral tablets',
            askTotalDaily: true,
            bands: [
                { label: '>50', minExclusive: 50, maxInclusive: Infinity, doseMg: 500, freq: 'BD', perDay: 2, avoid: false },
                { label: '25-50', minExclusive: 25, maxInclusive: 50, doseMg: 250, freq: 'BD', perDay: 2, avoid: false },
                { label: '10-24', minExclusive: 10, maxInclusive: 24, doseMg: 250, freq: 'OD', perDay: 1, avoid: false },
                { label: '<10', minExclusive: -Infinity, maxInclusive: 10, doseMg: 125, freq: 'OD', perDay: 1, avoid: false }
            ]
        },
        {
            routeText: 'IV infusion',
            askTotalDaily: false,
            bands: [
                { label: '>60', minExclusive: 60, maxInclusive: Infinity, doseMg: 100, freq: 'TDS', perDay: 3, avoid: false },
                { label: '30-60', minExclusive: 30, maxInclusive: 60, doseMg: 100, freq: 'BD', perDay: 2, avoid: false },
                { label: '10-29', minExclusive: 10, maxInclusive: 29, doseMg: 100, freq: 'OD', perDay: 1, avoid: false },
                { label: '<10', minExclusive: -Infinity, maxInclusive: 10, doseMg: 50, freq: 'OD', perDay: 1, avoid: false }
            ]
        }
    ];

    const sexProfiles = [
        { sex: 'male', constant: 1.23, formulaConstLabel: '1.23', pronoun: 'his', subject: 'He' },
        { sex: 'female', constant: 1.04, formulaConstLabel: '1.04', pronoun: 'her', subject: 'She' }
    ];

    function matchBand(crcl, bands) {
        for (let i = 0; i < bands.length; i++) {
            const b = bands[i];
            if (crcl > b.minExclusive && crcl <= b.maxInclusive) {
                return b;
            }
        }
        return bands[bands.length - 1];
    }

    let schedule, sexProfile, age, weightKg, creatinine, crclExact, crclDisplay, band, answerValue;

    while (true) {
        schedule = schedules[getRandomInt(0, schedules.length - 1)];
        sexProfile = sexProfiles[getRandomInt(0, sexProfiles.length - 1)];
        age = getRandomInt(38, 89);
        weightKg = getRandomInt(45, 96);
        creatinine = getRandomInt(65, 950);

        const ageFactor = 140 - age;
        crclExact = (sexProfile.constant * ageFactor * weightKg) / creatinine;

        if (!Number.isFinite(crclExact) || crclExact <= 0.5 || crclExact > 160) {
            continue;
        }

        band = matchBand(crclExact, schedule.bands);

        // Keep "Avoid" rare (~8%) so standard dosing questions remain the main focus
        if (band.avoid && Math.random() >= 0.08) {
            continue;
        }

        crclDisplay = roundTo(crclExact, 3);
        answerValue = band.avoid
            ? 0
            : (schedule.askTotalDaily ? roundTo(band.doseMg * band.perDay, 2) : band.doseMg);

        break;
    }

    const ageMinus = 140 - age;
    const numeratorProd = roundTo(sexProfile.constant * ageMinus * weightKg, 3);
    const formattedCrcl = crclDisplay.toString();
    const formattedCreatinine = formatNumberWithCommas(creatinine);

    const tableRows = schedule.bands
        .map(
            b =>
                `<tr><td style='border:1px solid #ccc; padding:8px;'>${b.label}</td>` +
                `<td style='border:1px solid #ccc; padding:8px;'>${b.avoid ? 'Avoid' : `${b.doseMg} mg ${b.freq}`}</td></tr>`
        )
        .join('');

    const tableHtml =
        `<table style='width:100%; border:1px solid #ccc; border-collapse:collapse;'>` +
        `<tr><th style='border:1px solid #ccc; padding:8px;'>CrCl (mL/min)</th>` +
        `<th style='border:1px solid #ccc; padding:8px;'>Dosage</th></tr>` +
        `${tableRows}` +
        `</table>`;

    const askSentence = schedule.askTotalDaily
        ? `What total daily dose (in milligrams) is most appropriate for ${sexProfile.sex === 'male' ? 'him' : 'her'} given that ${sexProfile.pronoun} creatinine level is ${formattedCreatinine} micromol/L? Give your answer as a whole number.`
        : `What single dose (in milligrams) is most appropriate for ${sexProfile.sex === 'male' ? 'him' : 'her'} given that ${sexProfile.pronoun} creatinine level is ${formattedCreatinine} micromol/L? Give your answer as a whole number.`;

    const question =
        `A ${age}-year-old ${sexProfile.sex} has an ideal body weight (IBW) of ${weightKg} kg. ` +
        `${sexProfile.subject} is prescribed a drug which is principally renally excreted and is given by ${schedule.routeText}. ` +
        `The dose recommendations are as follows: <br /><br />` +
        `${tableHtml}<br />` +
        `$$\\text{CrCl (ml/min)}=\\frac{${sexProfile.formulaConstLabel} \\times (140-\\text{age}) \\times \\text{weight (kg)}}{\\text{Serum creatinine (micromol/L)}}$$ <br />` +
        `${askSentence}`;

    const freqNote =
        band.freq === 'BD'
            ? ' (Twice Daily)'
            : band.freq === 'OD'
                ? ' (Once Daily)'
                : band.freq === 'TDS'
                    ? ' (Three Times Daily)'
                    : '';

    const step3Text = band.avoid
        ? `The table advises to **Avoid** in this range (enter **0** if a numeric whole number is required). <br />`
        : schedule.askTotalDaily
            ? `${band.doseMg} mg x ${band.perDay} = ${formatNumberWithCommas(answerValue)} mg <br />`
            : `The recommended single dose is ${formatNumberWithCommas(answerValue)} mg (${band.freq}). <br />`;

    const solution =
        `**Step 1: Calculate the Creatinine Clearance (CrCl)** <br />` +
        `Using the formula provided for a ${sexProfile.sex} patient (constant = ${sexProfile.formulaConstLabel}): <br />` +
        `\\( \\text{CrCl} = \\frac{${sexProfile.formulaConstLabel} \\times (140 - ${age}) \\times ${weightKg}}{${formattedCreatinine}} \\) <br />` +
        `\\( \\text{CrCl} = \\frac{${sexProfile.formulaConstLabel} \\times ${ageMinus} \\times ${weightKg}}{${formattedCreatinine}} = \\frac{${numeratorProd}}{${formattedCreatinine}} = ${formattedCrcl} \\text{ mL/min} \\) <br />` +
        `<br />` +
        `**Step 2: Compare to the dose recommendation table** <br />` +
        `A CrCl of ${formattedCrcl} mL/min falls into the **${band.label} mL/min** range. <br />` +
        `The table specifies ${band.avoid ? '**Avoid**' : `a dose of **${band.doseMg} mg ${band.freq}**${freqNote}`}. <br />` +
        `<br />` +
        `**Step 3: ${schedule.askTotalDaily ? 'Calculate total daily dose' : 'Identify appropriate single dose'}** <br />` +
        `${step3Text}` +
        `<br />` +
        `**Answer:** ${answerValue}`;

    return {
        id: q_id,
        question,
        answer: answerValue,
        solution
    };
}

window.CurrentTestGenerators.push(generateRenalDosingQuestion);


function generateTopicalQuantityQuestion(q_id, roundToDecimalPlaces) {
    const bodyAreas = [
        { name: 'Face and neck', max2WkOd: 30, rangeLabel: '15 to 30 g' },
        { name: 'Both hands', max2WkOd: 30, rangeLabel: '15 to 30 g' },
        { name: 'Scalp', max2WkOd: 30, rangeLabel: '15 to 30 g' },
        { name: 'Both arms', max2WkOd: 60, rangeLabel: '30 to 60 g' },
        { name: 'Both legs', max2WkOd: 100, rangeLabel: '100 g' },
        { name: 'Trunk', max2WkOd: 100, rangeLabel: '100 g' }
    ];

    const preparations = [
        { name: 'Betnovate® 0.1% cream', form: 'cream' },
        { name: 'Betnovate® (betamethasone valerate) ointment', form: 'ointment' },
        { name: 'Dermovate® ointment', form: 'ointment' },
        { name: 'Hydrocortisone 1% cream', form: 'cream' },
        { name: 'Elocon® (mometasone furoate) ointment', form: 'ointment' },
        { name: 'Eumovate® cream', form: 'cream' },
        { name: 'Haelan® (fludroxycortide) cream', form: 'cream' },
        { name: 'Synalar® (fluocinolone acetonide) ointment', form: 'ointment' },
        { name: 'Modrasone® (alclometasone dipropionate) cream', form: 'cream' },
        { name: 'Cutivate® (fluticasone propionate) cream', form: 'cream' },
        { name: 'Locoid® (hydrocortisone butyrate) ointment', form: 'ointment' },
        { name: 'Propaderm® (beclometasone dipropionate) ointment', form: 'ointment' },
        { name: 'Diprosone® (betamethasone dipropionate) cream', form: 'cream' },
        { name: 'Nerisone® (diflucortolone valerate) cream', form: 'cream' }
    ];

    const frequencies = [
        { label: 'once daily', shortLabel: 'Once Daily', multiplier: 1 },
        { label: 'twice daily', shortLabel: 'Twice Daily', multiplier: 2 }
    ];

    const durationsWeeks = [1, 2, 3, 4, 6, 8];

    function pickDistinctAreas(count) {
        const pool = bodyAreas.slice();
        const picked = [];
        for (let i = 0; i < count && pool.length > 0; i++) {
            const idx = getRandomInt(0, pool.length - 1);
            picked.push(pool[idx]);
            pool.splice(idx, 1);
        }
        return picked;
    }

    function formatAreaList(areas) {
        if (areas.length === 1) return areas[0].name;
        if (areas.length === 2) return `${areas[0].name} and ${areas[1].name}`;
        return `${areas.slice(0, -1).map(a => a.name).join(', ')}, and ${areas[areas.length - 1].name}`;
    }

    const age = getRandomInt(18, 88);
    const prep = preparations[getRandomInt(0, preparations.length - 1)];
    const areaCount = getRandomInt(1, 3);
    const selectedAreas = pickDistinctAreas(areaCount);

    let freq, weeks;
    do {
        freq = frequencies[getRandomInt(0, frequencies.length - 1)];
        weeks = durationsWeeks[getRandomInt(0, durationsWeeks.length - 1)];
    } while (freq.multiplier === 1 && weeks === 2);

    const base2WkOd = selectedAreas.reduce((sum, area) => sum + area.max2WkOd, 0);
    const at2WkFreq = roundTo(base2WkOd * freq.multiplier, 2);
    const durationFactor = weeks / 2;
    const totalGramsExact = roundTo(at2WkFreq * durationFactor, 2);

    const tableRows = bodyAreas
        .map(
            a =>
                `<tr><td style='border:1px solid #000; padding:8px;'>${a.name}</td>` +
                `<td style='border:1px solid #000; padding:8px; text-align:center;'>${a.rangeLabel}</td></tr>`
        )
        .join('');

    const tableHtml =
        `<table style='width:100%; border:1px solid #000; border-collapse:collapse;'>` +
        `<thead>` +
        `<tr>` +
        `<th colspan='2' style='border:1px solid #000; padding:8px; background-color:#f2f2f2; text-align:center;'>Suitable quantities of corticosteroid preparations to be prescribed for specific areas of the body</th>` +
        `</tr>` +
        `</thead>` +
        `<tbody>` +
        `${tableRows}` +
        `<tr>` +
        `<td colspan='2' style='border:1px solid #000; padding:8px; font-style:italic; text-align:center;'>These amounts are usually suitable for an adult for a single daily application for two weeks</td>` +
        `</tr>` +
        `</tbody>` +
        `</table>`;

    const areaPhrase = formatAreaList(selectedAreas);
    const weekWord = weeks === 1 ? '1 week' : `${weeks} weeks`;

    const question =
        `A ${age}-year-old patient is prescribed ${prep.name} to be applied to ${areaPhrase} ${freq.label} for ${weekWord}. ` +
        `With reference to the table below, calculate the maximum number of grams of ${prep.form} that should be supplied to complete the course. Give your answer as a whole number. <br /><br />` +
        `${tableHtml}`;

    const areaLines = selectedAreas
        .map(a => `- ${a.name}: ${a.max2WkOd} g <br />`)
        .join('');

    const durationNote =
        weeks === 2
            ? 'The duration matches the 2-week standard exactly:'
            : weeks === 1
                ? '1 week is half of the 2-week standard (0.5x):'
                : `${weekWord} is ${durationFactor} times the duration of the 2-week standard (${durationFactor}x):`;

    const solution =
        `**Step 1: Identify maximum grams for specified areas (2 weeks, 1x daily)** <br />` +
        `${areaLines}` +
        `Total base quantity = ${formatNumberWithCommas(base2WkOd)} g <br />` +
        `<br />` +
        `**Step 2: Adjust for Frequency (${freq.shortLabel})** <br />` +
        `${formatNumberWithCommas(base2WkOd)} g x ${freq.multiplier} = ${formatNumberWithCommas(at2WkFreq)} g <br />` +
        `<br />` +
        `**Step 3: Adjust for Duration (${weekWord})** <br />` +
        `${durationNote} <br />` +
        `${formatNumberWithCommas(at2WkFreq)} g x ${durationFactor} = ${formatNumberWithCommas(totalGramsExact)} g <br />` +
        `<br />` +
        `**Answer:** ${totalGramsExact}`;

    return {
        id: q_id,
        question,
        answer: totalGramsExact,
        solution
    };
}

window.CurrentTestGenerators.push(generateTopicalQuantityQuestion);


function generateBsaDosingQuestion(q_id, roundToDecimalPlaces) {
    function hasAtMostThreeDecimals(num) {
        const scaled = num * 1000;
        return Math.abs(scaled - Math.round(scaled)) < 1e-9;
    }

    function pickRealisticDimensions(isChild) {
        const minWeight = isChild ? 18 : 45;
        const maxWeight = isChild ? 48 : 115;
        const minHeightCm = isChild ? 80 : 145;
        const maxHeightCm = isChild ? 150 : 200;

        for (let attempt = 0; attempt < 2000; attempt++) {
            const weightKg = getRandomInt(minWeight, maxWeight);
            const heightCm = getRandomInt(minHeightCm, maxHeightCm);

            // Guard against mismatched extreme weight-for-height pairings
            const bmiApprox = weightKg / Math.pow(heightCm / 100, 2);
            if (isChild && (bmiApprox < 12.5 || bmiApprox > 24)) continue;
            if (!isChild && (bmiApprox < 16 || bmiApprox > 36)) continue;

            const bsaExact = Math.sqrt((weightKg * heightCm) / 3600);
            if (!Number.isFinite(bsaExact) || bsaExact <= 0.4 || bsaExact > 2.8) continue;
            if (!hasAtMostThreeDecimals(bsaExact)) continue;

            const bsa = roundTo(bsaExact, 3);
            return { isChild, weightKg, heightCm, bsa };
        }
        return null;
    }

    const drugScenarios = [
        {
            drugLabel: 'a chemotherapy drug',
            dosePerM2Options: [20, 40, 45, 50, 60, 75, 80, 100, 120, 125, 150, 200, 250, 300],
            tabStrengths: [5, 10, 13, 15, 20, 25, 40, 50, 60, 100]
        },
        {
            drugLabel: 'an oral corticosteroid',
            dosePerM2Options: [20, 40, 50, 60, 80],
            tabStrengths: [5, 10, 20, 25]
        },
        {
            drugLabel: 'an immunosuppressant drug',
            dosePerM2Options: [50, 75, 100, 150, 200],
            tabStrengths: [25, 50, 100]
        },
        {
            drugLabel: 'a specialized medication',
            dosePerM2Options: [10, 20, 40, 50, 60, 80, 100, 120, 150],
            tabStrengths: [5, 10, 15, 20, 25, 40, 50]
        }
    ];

    const regimens = [
        { text: 'as a single dose on day 1 of a 14-day cycle', dosesPerDay: 1, days: 1, cycleNote: 'single dose on Day 1' },
        { text: 'once daily on day 1 of a therapy course', dosesPerDay: 1, days: 1, cycleNote: '1 dose on Day 1' },
        { text: 'twice daily on day 1 of a 14-day cycle', dosesPerDay: 2, days: 1, cycleNote: '2 doses on Day 1' },
        { text: 'twice daily on day 1 of a 21-day cycle', dosesPerDay: 2, days: 1, cycleNote: '2 doses on Day 1' },
        { text: 'twice daily on day 1 of a 28-day cycle', dosesPerDay: 2, days: 1, cycleNote: '2 doses on Day 1' },
        { text: 'once daily on days 1 and 2 of a 21-day cycle', dosesPerDay: 1, days: 2, cycleNote: '1 dose daily x 2 days = 2 doses' },
        { text: 'twice daily on days 1 and 2 of a 21-day cycle', dosesPerDay: 2, days: 2, cycleNote: '2 doses per day x 2 days = 4 doses' },
        { text: 'once daily on days 1 to 3 of a 14-day cycle', dosesPerDay: 1, days: 3, cycleNote: '1 dose per day x 3 days = 3 doses' },
        { text: 'once daily on days 1 to 4 of a treatment cycle', dosesPerDay: 1, days: 4, cycleNote: '1 dose per day x 4 days = 4 doses' },
        { text: 'once daily for 5 days', dosesPerDay: 1, days: 5, cycleNote: '1 dose per day x 5 days = 5 doses' },
        { text: 'three times a day for a 7-day treatment course', dosesPerDay: 3, days: 7, cycleNote: '3 doses per day x 7 days = 21 doses' }
    ];

    let patient, scenario, regimen, dosePerM2, singleDoseMg, totalMg, tabStrength, tabletCount;

    while (true) {
        const isChild = Math.random() < 0.3;
        patient = pickRealisticDimensions(isChild);
        if (!patient) continue;

        scenario = drugScenarios[getRandomInt(0, drugScenarios.length - 1)];
        regimen = regimens[getRandomInt(0, regimens.length - 1)];
        dosePerM2 = scenario.dosePerM2Options[getRandomInt(0, scenario.dosePerM2Options.length - 1)];

        const rawSingleDose = dosePerM2 * patient.bsa;
        singleDoseMg = roundTo(rawSingleDose, 4);
        if (Math.abs(singleDoseMg - Math.round(singleDoseMg)) > 1e-9) {
            continue;
        }
        singleDoseMg = Math.round(singleDoseMg);

        const totalDoses = regimen.dosesPerDay * regimen.days;
        totalMg = singleDoseMg * totalDoses;

        const validStrengths = scenario.tabStrengths.filter(s => {
            if (totalMg % s !== 0) return false;
            const tabs = totalMg / s;
            return tabs >= 2 && tabs <= 30;
        });

        if (validStrengths.length === 0) {
            continue;
        }

        tabStrength = validStrengths[getRandomInt(0, validStrengths.length - 1)];
        tabletCount = totalMg / tabStrength;
        break;
    }

    const useMeters = Math.random() < 0.65;
    const heightText = useMeters ? `${(patient.heightCm / 100).toFixed(2)} m` : `${patient.heightCm} cm`;
    const patientSubject = patient.isChild ? 'A pediatric patient' : 'A patient';
    const bsaDisplay = Number.isInteger(patient.bsa) ? patient.bsa.toFixed(1) : patient.bsa.toString();
    const product = patient.weightKg * patient.heightCm;
    const quotient = roundTo(product / 3600, 6);
    const totalDoses = regimen.dosesPerDay * regimen.days;

    const questionStyle = getRandomInt(0, 1);
    const question =
        questionStyle === 0
            ? `${patientSubject} is prescribed ${scenario.drugLabel} at a dose of ${dosePerM2} mg/m² ${regimen.text}. ` +
              `The patient weighs ${patient.weightKg} kg and is ${heightText} tall. ` +
              `How many ${tabStrength} mg tablets are needed to provide treatment for each cycle? Give your answer as a whole number.`
            : `${patientSubject} weighing ${patient.weightKg} kg with a height of ${heightText} is prescribed ${scenario.drugLabel} at a dose of ${dosePerM2} mg/m² ${regimen.text}. ` +
              `How many ${tabStrength} mg tablets are required to complete this treatment course? Give your answer as a whole number.`;

    const heightConversionLine = useMeters ? `Height = ${patient.heightCm} cm. <br />` : '';

    const step2Lines =
        totalDoses === 1
            ? `Total mg needed (${regimen.cycleNote}): \\( ${dosePerM2} \\text{ mg/m}^2 \\times ${bsaDisplay} \\text{ m}^2 = ${formatNumberWithCommas(totalMg)} \\text{ mg} \\) <br />`
            : `mg per dose: \\( ${dosePerM2} \\text{ mg/m}^2 \\times ${bsaDisplay} \\text{ m}^2 = ${formatNumberWithCommas(singleDoseMg)} \\text{ mg} \\) <br />` +
              `Doses per cycle: ${regimen.cycleNote} <br />` +
              `Total mg per cycle: \\( ${formatNumberWithCommas(singleDoseMg)} \\text{ mg} \\times ${totalDoses} = ${formatNumberWithCommas(totalMg)} \\text{ mg} \\) <br />`;

    const solution =
        `**Step 1: Calculate Body Surface Area (BSA)** <br />` +
        `${heightConversionLine}` +
        `\\( \\text{BSA} = \\sqrt{\\frac{${patient.weightKg} \\text{ kg} \\times ${patient.heightCm} \\text{ cm}}{3600}} = \\sqrt{\\frac{${product}}{3600}} = \\sqrt{${quotient}} = ${bsaDisplay} \\text{ m}^2 \\) <br />` +
        `<br />` +
        `**Step 2: Calculate the Dose (Need)** <br />` +
        `${step2Lines}` +
        `<br />` +
        `**Step 3: Using \\( \\frac{\\text{Need}}{\\text{Have}} \\times \\text{Supplied In} \\)** <br />` +
        `\\( \\frac{${totalMg} \\text{ mg}}{${tabStrength} \\text{ mg}} \\times 1 \\text{ tablet} = ${tabletCount} \\text{ tablets} \\) <br />` +
        `<br />` +
        `**Answer:** ${tabletCount}`;

    return {
        id: q_id,
        question,
        answer: tabletCount,
        solution
    };
}

window.CurrentTestGenerators.push(generateBsaDosingQuestion);


function generateSyringeDriverRateQuestion(q_id, roundToDecimalPlaces) {
    const medications = [
        {
            name: 'midazolam',
            ampoules: [
                { label: '10 mg/2 mL', mgPerMl: 5, dosesMg: [10, 15, 20, 25, 30, 40, 45, 60] },
                { label: '10 mg/5 mL', mgPerMl: 2, dosesMg: [10, 15, 20, 30] }
            ]
        },
        {
            name: 'morphine sulfate',
            ampoules: [
                { label: '10 mg/1 mL', mgPerMl: 10, dosesMg: [10, 15, 20, 30, 40, 50, 60] },
                { label: '30 mg/1 mL', mgPerMl: 30, dosesMg: [30, 60, 90, 120] }
            ]
        },
        {
            name: 'cyclizine',
            ampoules: [
                { label: '50 mg/1 mL', mgPerMl: 50, dosesMg: [50, 100, 150] }
            ]
        },
        {
            name: 'oxycodone',
            ampoules: [
                { label: '10 mg/1 mL', mgPerMl: 10, dosesMg: [10, 15, 20, 30, 40] },
                { label: '50 mg/1 mL', mgPerMl: 50, dosesMg: [50, 100] }
            ]
        },
        {
            name: 'haloperidol',
            ampoules: [
                { label: '5 mg/1 mL', mgPerMl: 5, dosesMg: [2.5, 5, 7.5, 10] }
            ]
        },
        {
            name: 'levomepromazine',
            ampoules: [
                { label: '25 mg/1 mL', mgPerMl: 25, dosesMg: [6.25, 12.5, 25, 50] }
            ]
        },
        {
            name: 'metoclopramide',
            ampoules: [
                { label: '10 mg/2 mL', mgPerMl: 5, dosesMg: [20, 30, 40, 60] }
            ]
        },
        {
            name: 'octreotide',
            unit: 'micrograms',
            ampoules: [
                { label: '100 micrograms/mL', concPerMl: 100, doses: [250, 300, 500, 600] },
                { label: '500 micrograms/mL', concPerMl: 500, doses: [500, 750, 1000] }
            ]
        },
        {
            name: 'furosemide',
            ampoules: [
                { label: '10 mg/mL', mgPerMl: 10, dosesMg: [40, 60, 80, 100] }
            ]
        },
        {
            name: 'hyoscine butylbromide',
            ampoules: [
                { label: '20 mg/mL', mgPerMl: 20, dosesMg: [40, 60, 80, 120] }
            ]
        },
        {
            name: 'hyoscine hydrobromide',
            ampoules: [
                { label: '400 micrograms/mL', concPerMl: 400, dosesMg: [1.2, 1.6, 2.4], isMicrogramAmp: true }
            ]
        },
        {
            name: 'dexamethasone',
            ampoules: [
                { label: '4 mg/mL', mgPerMl: 4, dosesMg: [4, 8, 12, 16] }
            ]
        }
    ];

    const diluents = ['water for injection', '0.9% sodium chloride'];
    const finalVolumesMl = [12, 15, 18, 20, 24, 30, 36, 48];
    const durationsHours = [24, 24, 24, 24, 12, 48];

    let med, amp, prescribedDoseText, finalVolume, durationHours, exactRate, decimalCount, roundedRate, roundingPrompt, roundedNote;

    while (true) {
        med = medications[getRandomInt(0, medications.length - 1)];
        amp = med.ampoules[getRandomInt(0, med.ampoules.length - 1)];
        finalVolume = finalVolumesMl[getRandomInt(0, finalVolumesMl.length - 1)];
        durationHours = durationsHours[getRandomInt(0, durationsHours.length - 1)];

        let drugVolumeMl;
        if (med.unit === 'micrograms') {
            const doseMcg = amp.doses[getRandomInt(0, amp.doses.length - 1)];
            drugVolumeMl = doseMcg / amp.concPerMl;
            prescribedDoseText = `${doseMcg} micrograms`;
        } else if (amp.isMicrogramAmp) {
            const doseMg = amp.dosesMg[getRandomInt(0, amp.dosesMg.length - 1)];
            drugVolumeMl = (doseMg * 1000) / amp.concPerMl;
            prescribedDoseText = `${doseMg} mg`;
        } else {
            const doseMg = amp.dosesMg[getRandomInt(0, amp.dosesMg.length - 1)];
            drugVolumeMl = doseMg / amp.mgPerMl;
            prescribedDoseText = `${doseMg} mg`;
        }

        // Ensure the drug ampoule volume comfortably fits inside the final syringe volume
        if (drugVolumeMl >= finalVolume - 2) {
            continue;
        }

        exactRate = finalVolume / durationHours;
        const scaled1000 = exactRate * 1000;
        if (Math.abs(scaled1000 - Math.round(scaled1000)) > 1e-9) {
            continue;
        }

        const cleanExact = roundTo(exactRate, 3);
        const decPart = cleanExact.toString().split('.')[1] || '';
        decimalCount = decPart.length;

        if (decimalCount === 0) {
            roundedRate = cleanExact;
            roundingPrompt = 'Give your answer as a whole number.';
            roundedNote = '';
        } else if (decimalCount === 1) {
            roundedRate = cleanExact;
            roundingPrompt = 'Give your answer to one decimal place.';
            roundedNote = '';
        } else if (decimalCount === 2) {
            roundedRate = cleanExact;
            roundingPrompt = 'Give your answer to two decimal places.';
            roundedNote = '';
        } else {
            // 3 decimal places (e.g. 0.625): either ask to 3 d.p. or round to 2 d.p. (0.63) as in YAML id 385/390/398
            if (Math.random() < 0.6) {
                roundedRate = roundTo(cleanExact, 2);
                roundingPrompt = 'Give your answer to two decimal places.';
                roundedNote = ' (Rounded to two decimal places)';
            } else {
                roundedRate = cleanExact;
                roundingPrompt = 'Give your answer to three decimal places.';
                roundedNote = '';
            }
        }

        break;
    }

    const diluent = diluents[getRandomInt(0, diluents.length - 1)];
    const exactRateDisplay = roundTo(exactRate, 3).toString();

    const phrasingStyle = getRandomInt(0, 3);
    let supplySentence;
    if (phrasingStyle === 0) {
        supplySentence = `You supply the ${amp.label} ${med.name} ampoules which need to be made up to a final volume of ${finalVolume} mL with ${diluent} in the syringe driver.`;
    } else if (phrasingStyle === 1) {
        supplySentence = `The pharmacy supplies ${med.name} ${amp.label} ampoules. The medication needs to be made up to a final volume of ${finalVolume} mL with ${diluent}.`;
    } else if (phrasingStyle === 2) {
        supplySentence = `The available ampoules are ${amp.label}. The medication needs to be made up to a final volume of ${finalVolume} mL with ${diluent}.`;
    } else {
        supplySentence = `The dispensary supplies ${amp.label} ampoules. The medication is to be made up to a final volume of ${finalVolume} mL with ${diluent}.`;
    }

    const question =
        `A patient is prescribed ${med.name} ${prescribedDoseText} via a syringe driver over ${durationHours} hours. ` +
        `${supplySentence} ` +
        `What rate should the infusion be set at in mL/hour? ${roundingPrompt}`;

    const solution =
        `**Step 1: Identify the final volume and duration** <br />` +
        `Final total volume = ${finalVolume} mL <br />` +
        `Total time = ${durationHours} hours <br />` +
        `<br />` +
        `**Step 2: Calculate the infusion rate** <br />` +
        `Rate (mL/hr) = Total Volume / Total Time <br />` +
        `\\( ${finalVolume} \\text{ mL} / ${durationHours} \\text{ hours} = ${exactRateDisplay} \\text{ mL/hr} \\) <br />` +
        `<br />` +
        `**Answer:** ${roundedRate}${roundedNote}`;

    return {
        id: q_id,
        question,
        answer: roundedRate,
        solution
    };
}

window.CurrentTestGenerators.push(generateSyringeDriverRateQuestion);


function generateDrugEquivalentQuestion(q_id, roundToDecimalPlaces) {
    // Equivalence units matching UK clinical tables:
    // Hydrocortisone 20 mg = Prednisolone 5 mg = Methylprednisolone 4 mg = Dexamethasone 0.75 mg
    const conversions = [
        {
            fromDrug: 'hydrocortisone',
            fromShort: 'Hydro',
            fromUnitMg: 20,
            fromDosesMg: [20, 40, 60, 80, 100, 120, 160],
            routePhrases: ['by IM injection', 'by injection'],
            toDrug: 'prednisolone',
            toShort: 'Pred',
            toUnitMg: 5,
            targetFormLabel: 'oral prednisolone',
            tabStrengths: [1, 5]
        },
        {
            fromDrug: 'prednisolone',
            fromShort: 'Pred',
            fromUnitMg: 5,
            fromDosesMg: [10, 15, 20, 30, 40],
            routePhrases: ['of oral prednisolone', 'of prednisolone'],
            toDrug: 'hydrocortisone',
            toShort: 'Hydro',
            toUnitMg: 20,
            targetFormLabel: 'hydrocortisone',
            tabStrengths: [10, 20]
        },
        {
            fromDrug: 'prednisolone',
            fromShort: 'Pred',
            fromUnitMg: 5,
            fromDosesMg: [10, 15, 20, 25, 30, 40],
            routePhrases: ['of oral prednisolone', 'of prednisolone'],
            toDrug: 'methylprednisolone',
            toShort: 'Methyl',
            toUnitMg: 4,
            targetFormLabel: 'methylprednisolone',
            tabStrengths: [2, 4]
        },
        {
            fromDrug: 'dexamethasone',
            fromShort: 'Dex',
            fromUnitMg: 0.75,
            fromDosesMg: [0.75, 1.5, 2.25, 3, 4.5, 6],
            routePhrases: ['of dexamethasone'],
            toDrug: 'prednisolone',
            toShort: 'Pred',
            toUnitMg: 5,
            targetFormLabel: 'oral prednisolone',
            tabStrengths: [1, 5]
        },
        {
            fromDrug: 'dexamethasone',
            fromShort: 'Dex',
            fromUnitMg: 0.75,
            fromDosesMg: [0.75, 1.5, 3],
            routePhrases: ['of dexamethasone'],
            toDrug: 'hydrocortisone',
            toShort: 'Hydro',
            toUnitMg: 20,
            targetFormLabel: 'hydrocortisone',
            tabStrengths: [10, 20]
        }
    ];

    const durations = [
        { days: 5, text: 'a 5-day course', label: '5 days' },
        { days: 7, text: '7 days of treatment', label: '7 days' },
        { days: 7, text: 'a 7-day course', label: '7 days' },
        { days: 10, text: '10 days of treatment', label: '10 days' },
        { days: 10, text: 'a 10-day course', label: '10 days' },
        { days: 14, text: '2 weeks of treatment', label: '14 days (2 weeks)' },
        { days: 14, text: 'a 14-day course of treatment', label: '14 days' },
        { days: 21, text: 'a 21-day supply', label: '21 days' },
        { days: 21, text: 'a 21-day course of treatment', label: '21 days' },
        { days: 28, text: 'a 28-day course', label: '28 days' },
        { days: 30, text: 'a 30-day course', label: '30 days' },
        { days: 56, text: 'a 56-day supply', label: '56 days' }
    ];

    let conv, fromDoseMg, equivalentDailyMg, tabStrength, dailyTablets, duration, totalTablets;

    while (true) {
        conv = conversions[getRandomInt(0, conversions.length - 1)];
        fromDoseMg = conv.fromDosesMg[getRandomInt(0, conv.fromDosesMg.length - 1)];

        const rawEq = (fromDoseMg / conv.fromUnitMg) * conv.toUnitMg;
        const roundedEq = roundTo(rawEq, 4);
        if (Math.abs(roundedEq - Math.round(roundedEq)) > 1e-9) {
            continue;
        }
        equivalentDailyMg = Math.round(roundedEq);
        if (equivalentDailyMg <= 0) continue;

        const validStrengths = conv.tabStrengths.filter(s => {
            if (equivalentDailyMg % s !== 0) return false;
            const dTabs = equivalentDailyMg / s;
            return dTabs >= 1 && dTabs <= 30;
        });
        if (validStrengths.length === 0) continue;

        tabStrength = validStrengths[getRandomInt(0, validStrengths.length - 1)];
        dailyTablets = equivalentDailyMg / tabStrength;

        duration = durations[getRandomInt(0, durations.length - 1)];
        totalTablets = dailyTablets * duration.days;

        if (totalTablets >= 5 && totalTablets <= 600) {
            break;
        }
    }

    const includeAge = Math.random() < 0.55;
    const age = getRandomInt(24, 86);
    const patientPrefix = includeAge ? `A ${age}-year-old patient` : 'A patient';
    const routePhrase = conv.routePhrases[getRandomInt(0, conv.routePhrases.length - 1)];

    const equivStatement =
        conv.fromDrug === 'hydrocortisone' && conv.toDrug === 'prednisolone'
            ? `prednisolone ${conv.toUnitMg} mg = hydrocortisone ${conv.fromUnitMg} mg`
            : `${conv.targetFormLabel} ${conv.toUnitMg} mg is equivalent to ${conv.fromDrug} ${conv.fromUnitMg} mg`;

    const askStrengthPhrase =
        conv.tabStrengths.length > 1
            ? `how many ${tabStrength} mg tablets`
            : `how many tablets`;

    const question =
        `${patientPrefix} has been taking ${fromDoseMg} mg of ${conv.fromDrug} daily ${routePhrase}. ` +
        `They are now being switched to ${conv.targetFormLabel} ${tabStrength} mg tablets. ` +
        `Given that ${equivStatement}, ${askStrengthPhrase} should be supplied for ${duration.text}? Give your answer as a whole number.`;

    const dailyTabletWord = dailyTablets === 1 ? 'tablet daily' : 'tablets daily';
    const totalTabletWord = totalTablets === 1 ? 'tablet' : 'tablets';

    const solution =
        `**Step 1: Daily Dose (Need)** <br />` +
        `Calculate the equivalent daily dose of ${conv.toDrug}: <br />` +
        `\\( \\frac{${fromDoseMg} \\text{ mg (${conv.fromShort})}}{${conv.fromUnitMg} \\text{ mg (${conv.fromShort})}} \\times ${conv.toUnitMg} \\text{ mg (${conv.toShort})} = ${formatNumberWithCommas(equivalentDailyMg)} \\text{ mg ${conv.toDrug} daily} \\) <br />` +
        `<br />` +
        `**Step 2: Daily Tablet Count** <br />` +
        `Using \\( \\frac{\\text{Need}}{\\text{Have}} \\times \\text{Supplied In} \\) for ${tabStrength} mg tablets: <br />` +
        `\\( \\frac{${formatNumberWithCommas(equivalentDailyMg)} \\text{ mg}}{${tabStrength} \\text{ mg}} \\times 1 \\text{ tablet} = ${dailyTablets} \\text{ ${dailyTabletWord}} \\) <br />` +
        `<br />` +
        `**Step 3: Total Supply** <br />` +
        `${dailyTablets} ${dailyTablets === 1 ? 'tablet' : 'tablets'} x ${duration.label} = ${formatNumberWithCommas(totalTablets)} ${totalTabletWord} <br />` +
        `<br />` +
        `**Answer:** ${totalTablets}`;

    return {
        id: q_id,
        question,
        answer: totalTablets,
        solution
    };
}

window.CurrentTestGenerators.push(generateDrugEquivalentQuestion);


function generateMolarityMassQuestion(q_id, roundToDecimalPlaces) {
    const substances = [
        { name: 'magnesium sulfate', context: 'oral solution', mw: 120 },
        { name: 'sodium carbonate', context: 'buffer solution', mw: 106 },
        { name: 'potassium bicarbonate', context: 'cough linctus', mw: 100 },
        { name: 'ammonium chloride', context: 'solution', mw: 53.5 },
        { name: 'sodium phosphate', context: 'electrolyte replacement formula', mw: 142 },
        { name: 'lithium carbonate', context: 'oral solution', mw: 73.9 },
        { name: 'ferrous sulfate', context: 'solution', mw: 152 },
        { name: 'potassium iodide', context: 'oral solution', mw: 166 },
        { name: 'zinc sulfate', context: 'solution', mw: 161 },
        { name: 'citric acid', context: 'acidification solution', mw: 192 },
        { name: 'calcium gluconate', context: 'solution', mw: 430 },
        { name: 'sodium thiosulfate', context: 'solution', mw: 158 },
        { name: 'potassium dihydrogen phosphate', context: 'solution', mw: 136 },
        { name: 'ascorbic acid', context: 'solution', mw: 176 },
        { name: 'sodium metabisulphite', context: 'solution', mw: 190 },
        { name: 'magnesium chloride', context: 'solution', mw: 95 },
        { name: 'potassium nitrate', context: 'solution', mw: 101 },
        { name: 'sodium acetate', context: 'solution', mw: 82 },
        { name: 'calcium chloride', context: 'solution', mw: 111 },
        { name: 'sodium bromide', context: 'preparation', mw: 103 },
        { name: 'potassium chloride', context: 'solution', mw: 74.5 },
        { name: 'sodium bicarbonate', context: 'oral solution', mw: 84 },
        { name: 'sodium chloride', context: 'infusion', mw: 58.5 }
    ];

    function pickConcentration() {
        const mode = getRandomInt(0, 2);
        if (mode === 0) {
            // 2 decimal places (e.g. 0.05, 0.12, 0.15, 0.25, 0.35, 0.75)
            return roundTo(getRandomInt(2, 120) / 100, 2);
        } else if (mode === 1) {
            // 1 decimal place (e.g. 0.1, 0.2, 0.5, 1.2)
            return roundTo(getRandomInt(1, 15) / 10, 1);
        } else {
            // 3 decimal places for physiological/clinical concentrations (e.g. 0.154)
            return roundTo(getRandomInt(10, 500) / 1000, 3);
        }
    }

    function pickVolume() {
        const useMl = Math.random() < 0.7;
        if (useMl) {
            const ml = getRandomInt(1, 50) * 50; // 50 mL to 2,500 mL in 50 mL steps
            return {
                useMl: true,
                ml,
                litres: roundTo(ml / 1000, 3),
                batchText: `${formatNumberWithCommas(ml)} mL`
            };
        } else {
            const litres = roundTo(getRandomInt(2, 100) / 20, 2); // 0.10 L to 5.00 L in 0.05 L steps
            return {
                useMl: false,
                ml: null,
                litres,
                batchText: `${litres} L`
            };
        }
    }

    function pickMw(baseSubstance) {
        // 75% use realistic substance MW, 25% allow broader numerical MW values
        if (Math.random() < 0.75) {
            return baseSubstance.mw;
        }
        return roundTo(getRandomInt(240, 4800) / 10, 1);
    }

    function formatFixed(num, decimals) {
        if (decimals === 0) return String(Math.round(num));
        return Number(num).toFixed(decimals);
    }

    let substance, concentration, volume, mw, molesExact, massExact, decimals, answerStr, roundingPrompt, roundedNote;

    while (true) {
        substance = substances[getRandomInt(0, substances.length - 1)];
        concentration = pickConcentration();
        volume = pickVolume();
        mw = pickMw(substance);

        molesExact = roundTo(concentration * volume.litres, 6);
        massExact = roundTo(molesExact * mw, 6);

        if (!Number.isFinite(massExact) || massExact < 0.2 || massExact > 5000) {
            continue;
        }

        decimals = getRandomInt(0, 2);
        if (decimals === 0) {
            roundingPrompt = 'Give your answer as a whole number.';
        } else if (decimals === 1) {
            roundingPrompt = 'Give your answer to one decimal place.';
        } else {
            roundingPrompt = 'Give your answer to two decimal places.';
        }

        const roundedNum = roundTo(massExact, decimals);
        answerStr = formatFixed(roundedNum, decimals);

        const isExactAtDecimals = Math.abs(massExact - roundedNum) < 1e-9;
        if (isExactAtDecimals) {
            roundedNote = '';
        } else if (decimals === 0) {
            roundedNote = ' (Rounded to the nearest whole number)';
        } else if (decimals === 1) {
            roundedNote = ' (Rounded to one decimal place)';
        } else {
            roundedNote = ' (Rounded to two decimal places)';
        }

        break;
    }

    const mwPhrase = Math.random() < 0.35 ? `molecular weight (MW)` : `MW`;
    const prepPhrase =
        substance.context === 'electrolyte replacement formula' || substance.context === 'preparation'
            ? `a ${substance.context}`
            : `a ${substance.name} ${substance.context}`;

    const question =
        `A formula for ${prepPhrase} requires a concentration of ${concentration} moles/L. ` +
        `How many grams of ${substance.name} are required to prepare a ${volume.batchText} batch, given that the ${mwPhrase} of ${substance.name} is ${mw}? ${roundingPrompt}`;

    const step1Lines = volume.useMl
        ? `Convert volume to Litres: ${formatNumberWithCommas(volume.ml)} mL / 1,000 = ${volume.litres} L <br />` +
          `Total moles = ${concentration} moles/L x ${volume.litres} L = ${roundTo(molesExact, 5)} moles <br />`
        : `Total moles = ${concentration} moles/L x ${volume.litres} L = ${roundTo(molesExact, 5)} moles <br />`;

    const massDisplay = roundTo(massExact, 5);

    const solution =
        `**Step 1: Calculate the total moles (Need)** <br />` +
        `${step1Lines}` +
        `<br />` +
        `**Step 2: Convert moles to mass (grams)** <br />` +
        `Using \\( \\text{Mass} = \\text{Moles} \\times \\text{MW} \\): <br />` +
        `\\( ${roundTo(molesExact, 5)} \\text{ moles} \\times ${mw} = ${massDisplay} \\text{ g} \\) <br />` +
        `<br />` +
        `**Answer:** ${answerStr}${roundedNote}`;

    return {
        id: q_id,
        question,
        answer: decimals === 0 ? Number(answerStr) : answerStr,
        solution
    };
}

window.CurrentTestGenerators.push(generateMolarityMassQuestion);


function generateLoadingMaintenanceQuestion(q_id, roundToDecimalPlaces) {
    const scenarios = [
        {
            drug: 'aminophylline',
            routePrefix: 'IV aminophylline',
            loadingRange: [4, 7],
            loadingStep: 1,
            maintRange: [400, 900],
            maintStep: 50,
            hoursOptions: [4, 6, 8, 10, 12, 18, 24]
        },
        {
            drug: 'dobutamine',
            routePrefix: 'an infusion of dobutamine',
            loadingRange: [2, 5],
            loadingStep: 0.5,
            maintRange: [300, 750],
            maintStep: 50,
            hoursOptions: [4, 6, 8, 12, 24]
        },
        {
            drug: 'salbutamol',
            routePrefix: 'intravenous salbutamol',
            loadingRange: [0.05, 0.25],
            loadingStep: 0.05,
            maintRange: [150, 300],
            maintStep: 50,
            hoursOptions: [2, 4, 6, 8]
        },
        {
            drug: 'dopamine',
            routePrefix: 'a dopamine infusion',
            loadingRange: [2, 5],
            loadingStep: 1,
            maintRange: [300, 600],
            maintStep: 50,
            hoursOptions: [6, 8, 12, 24]
        },
        {
            drug: 'a drug',
            routePrefix: 'an infusion of a drug',
            loadingRange: [1, 6],
            loadingStep: 0.5,
            maintRange: [200, 800],
            maintStep: 50,
            hoursOptions: [4, 6, 8, 12, 24]
        },
        {
            drug: 'a medication',
            routePrefix: 'a continuous infusion of a medication',
            loadingRange: [0.5, 5],
            loadingStep: 0.5,
            maintRange: [150, 750],
            maintStep: 50,
            hoursOptions: [4, 6, 8, 12, 24]
        }
    ];

    const age = getRandomInt(22, 85);
    const weightKg = getRandomInt(50, 105);
    const sc = pickRandomItem(scenarios);
    const loadingMgPerKg = pickSteppedValue(sc.loadingRange[0], sc.loadingRange[1], sc.loadingStep);
    const maintMcgPerKgHr = pickSteppedValue(sc.maintRange[0], sc.maintRange[1], sc.maintStep);
    const hours = pickRandomItem(sc.hoursOptions);

    const loadingMgExact = roundTo(weightKg * loadingMgPerKg, 4);
    const maintMcgExact = roundTo(maintMcgPerKgHr * weightKg * hours, 4);
    const maintMgExact = roundTo(maintMcgExact / 1000, 4);
    const totalMgExact = roundTo(loadingMgExact + maintMgExact, 4);

    const answerWhole = Math.round(totalMgExact);
    const isExactWhole = Math.abs(totalMgExact - answerWhole) < 1e-9;
    const roundedNote = isExactWhole ? '' : ' (Rounded to the nearest whole number)';

    const durationText = `${hours} hours`;
    const periodText = `this ${hours}-hour period`;

    const templateIdx = getRandomInt(0, 2);
    let question;
    if (templateIdx === 0) {
        question =
            `A ${age}-year-old patient weighing ${weightKg} kg is admitted and started on ${sc.routePrefix}. ` +
            `The doctor prescribes a loading dose of ${loadingMgPerKg} mg/kg followed by a continuous infusion at a rate of ${maintMcgPerKgHr} microg/kg/hr for ${durationText}. ` +
            `What is the total dose of ${sc.drug} in milligrams that the patient will receive over ${periodText}? Give your answer as a whole number.`;
    } else if (templateIdx === 1) {
        question =
            `A ${age}-year-old patient weighing ${weightKg} kg is prescribed a loading dose of ${loadingMgPerKg} mg/kg of ${sc.drug} followed by a maintenance infusion of ${maintMcgPerKgHr} microg/kg/hr for ${durationText}. ` +
            `What is the total dose of ${sc.drug} in milligrams that the patient will receive? Give your answer as a whole number.`;
    } else {
        question =
            `A ${age}-year-old patient weighing ${weightKg} kg requires a loading dose of ${loadingMgPerKg} mg/kg of ${sc.drug}. ` +
            `This is to be followed by a continuous maintenance infusion at a rate of ${maintMcgPerKgHr} microg/kg/hr for ${durationText}. ` +
            `What is the total dose of ${sc.drug} in milligrams provided to the patient? Give your answer as a whole number.`;
    }

    const loadingDisplay = formatNumberWithCommas(roundTo(loadingMgExact, 3));
    const maintMcgDisplay = formatNumberWithCommas(roundTo(maintMcgExact, 2));
    const maintMgDisplay = formatNumberWithCommas(roundTo(maintMgExact, 4));
    const totalExactDisplay = formatNumberWithCommas(roundTo(totalMgExact, 4));
    const answerDisplay = formatNumberWithCommas(answerWhole);

    const solution =
        `**Step 1: Calculate the loading dose (Need)** <br />` +
        `${weightKg} kg x ${loadingMgPerKg} mg/kg = ${loadingDisplay} mg <br />` +
        `<br />` +
        `**Step 2: Calculate the maintenance infusion dose (Need)** <br />` +
        `Total microg: ${maintMcgPerKgHr} microg/kg/hr x ${weightKg} kg x ${durationText} = ${maintMcgDisplay} microg <br />` +
        `Convert to mg: ${maintMcgDisplay} / 1,000 = ${maintMgDisplay} mg <br />` +
        `<br />` +
        `**Step 3: Calculate the total dose** <br />` +
        `Total = ${loadingDisplay} mg (loading) + ${maintMgDisplay} mg (maintenance) = ${totalExactDisplay} mg <br />` +
        `<br />` +
        `**Answer:** ${answerDisplay}${roundedNote}`;

    return {
        id: q_id,
        question,
        answer: answerWhole,
        solution
    };
}

window.CurrentTestGenerators.push(generateLoadingMaintenanceQuestion);


function generateIncrementalCostQuestion(q_id, roundToDecimalPlaces) {
    function pickStepped(minVal, maxVal, step) {
        const steps = Math.max(0, Math.floor((maxVal - minVal) / step));
        const idx = getRandomInt(0, steps);
        const stepStr = String(step);
        const decimals = stepStr.includes('.') ? stepStr.split('.')[1].length : 0;
        return roundTo(minVal + idx * step, decimals);
    }

    function formatPounds(amount) {
        return `£${formatNumberWithCommas(amount)}`;
    }

    const scenarios = [
        {
            intro: 'A new drug to treat children with cystic fibrosis has been released (Drug B). The existing drug (Drug A) increases the predicted forced expiratory volume (FEV1) by an average of {a} compared to placebo, at an annual cost of {costA}. Drug B increases the FEV1 by an average of {b} compared to placebo and costs {costB} per year.',
            ask: 'What is the cost (in pounds) of each additional 1% FEV1 with Drug B compared to Drug A? Give your answer as a whole number.',
            step3Label: 'Calculate cost per additional 1% benefit',
            divisorText: '{diffBenefit}',
            minBenefit: 1.0,
            maxBenefit: 12.0,
            stepBenefit: 0.5,
            unit: '%',
            perUnit: 1,
            costMin: 5000,
            costMax: 90000,
            costStep: 1000,
            rateMin: 1500,
            rateMax: 15000,
            rateStep: 500
        },
        {
            intro: 'A new treatment for chronic obstructive pulmonary disease (COPD) has been introduced (Treatment B). The standard treatment (Treatment A) improves lung function by {a} at an annual cost of {costA}. Treatment B improves lung function by {b} and costs {costB} per year.',
            ask: 'What is the cost (in pounds) of each additional 1% improvement with Treatment B compared to Treatment A? Give your answer as a whole number.',
            step3Label: 'Calculate cost per additional 1% benefit',
            divisorText: '{diffBenefit}',
            minBenefit: 2,
            maxBenefit: 20,
            stepBenefit: 1,
            unit: '%',
            perUnit: 1,
            costMin: 4000,
            costMax: 50000,
            costStep: 1000,
            rateMin: 1000,
            rateMax: 8000,
            rateStep: 500
        },
        {
            intro: 'A new biological therapy for rheumatoid arthritis (Drug B) is compared to the current standard (Drug A). Drug A provides a {a} reduction in symptoms at a cost of {costA} per annum. Drug B provides a {b} reduction in symptoms at a cost of {costB} per annum.',
            ask: 'What is the cost (in pounds) of each additional 1% symptom reduction provided by Drug B? Give your answer as a whole number.',
            step3Label: 'Calculate cost per additional 1% benefit',
            divisorText: '{diffBenefit}',
            minBenefit: 5,
            maxBenefit: 45,
            stepBenefit: 1,
            unit: '%',
            perUnit: 1,
            costMin: 5000,
            costMax: 60000,
            costStep: 1000,
            rateMin: 200,
            rateMax: 3000,
            rateStep: 100
        },
        {
            intro: 'A health board is reviewing two drugs for diabetes management. Drug A reduces HbA1c levels by {a} and costs {costA} per year. Drug B reduces HbA1c by {b} and costs {costB} per year.',
            ask: 'What is the cost (in pounds) for each additional 0.1% reduction in HbA1c achieved by using Drug B instead of Drug A? Give your answer as a whole number.',
            step3Label: 'Calculate cost per additional 0.1% unit',
            divisorText: '{units} \\text{ units}',
            minBenefit: 0.2,
            maxBenefit: 1.5,
            stepBenefit: 0.1,
            unit: '%',
            perUnit: 0.1,
            costMin: 200,
            costMax: 3000,
            costStep: 100,
            rateMin: 50,
            rateMax: 600,
            rateStep: 25
        },
        {
            intro: 'Two inhaled medications are available for asthma. Medication A increases the peak flow rate by {a} at an annual cost of {costA}. Medication B increases the peak flow rate by {b} and costs {costB} per year.',
            ask: 'What is the cost (in pounds) of each additional 1% peak flow increase with Medication B compared to Medication A? Give your answer as a whole number.',
            step3Label: 'Calculate cost per additional 1% benefit',
            divisorText: '{diffBenefit}',
            minBenefit: 3,
            maxBenefit: 25,
            stepBenefit: 1,
            unit: '%',
            perUnit: 1,
            costMin: 200,
            costMax: 5000,
            costStep: 100,
            rateMin: 50,
            rateMax: 1000,
            rateStep: 25
        },
        {
            intro: 'A new growth hormone treatment (Drug B) has been approved for children with a specific deficiency. The standard treatment (Drug A) results in an average growth increase of {a} per year at an annual cost of {costA}. Drug B results in an average growth increase of {b} per year at an annual cost of {costB}.',
            ask: 'What is the incremental cost (in pounds) for each additional 1 cm of growth achieved by using Drug B instead of Drug A? Give your answer as a whole number.',
            step3Label: 'Calculate cost per additional 1 cm of growth',
            divisorText: '{diffBenefit} \\text{ cm}',
            minBenefit: 2,
            maxBenefit: 10,
            stepBenefit: 0.5,
            unit: ' cm',
            perUnit: 1,
            costMin: 4000,
            costMax: 40000,
            costStep: 1000,
            rateMin: 500,
            rateMax: 6000,
            rateStep: 100
        },
        {
            intro: 'A clinic is comparing two weight-management medications. Medication A results in an average weight loss of {a} over a 6-month period at a cost of {costA}. Medication B results in an average weight loss of {b} over the same period at a cost of {costB}.',
            ask: 'What is the cost (in pounds) for each additional 1 kg of weight loss achieved with Medication B compared to Medication A? Give your answer as a whole number.',
            step3Label: 'Calculate cost per additional 1 kg of weight loss',
            divisorText: '{diffBenefit} \\text{ kg}',
            minBenefit: 2,
            maxBenefit: 12,
            stepBenefit: 1,
            unit: ' kg',
            perUnit: 1,
            costMin: 200,
            costMax: 4000,
            costStep: 50,
            rateMin: 50,
            rateMax: 600,
            rateStep: 25
        },
        {
            intro: 'A new antihypertensive drug (Drug B) is being evaluated. The current standard (Drug A) reduces systolic blood pressure by an average of {a} at a cost of {costA} per year. Drug B reduces systolic blood pressure by {b} at a cost of {costB} per year.',
            ask: 'What is the cost (in pounds) for each additional 1 mmHg reduction in blood pressure with Drug B compared to Drug A? Give your answer as a whole number.',
            step3Label: 'Calculate cost per additional 1 mmHg reduction',
            divisorText: '{diffBenefit} \\text{ mmHg}',
            minBenefit: 4,
            maxBenefit: 20,
            stepBenefit: 1,
            unit: ' mmHg',
            perUnit: 1,
            costMin: 50,
            costMax: 1500,
            costStep: 20,
            rateMin: 10,
            rateMax: 200,
            rateStep: 5
        },
        {
            intro: 'A health authority is assessing a new oncology drug (Drug B) versus the standard care (Drug A). Drug A is known to extend life expectancy by an average of {a} at a total cost of {costA}. Drug B extends life expectancy by an average of {b} at a total cost of {costB}.',
            ask: 'What is the cost (in pounds) for each additional month of survival achieved by using Drug B? Give your answer as a whole number.',
            step3Label: 'Calculate cost per additional 1 month benefit',
            divisorText: '{diffBenefit} \\text{ months}',
            minBenefit: 2,
            maxBenefit: 12,
            stepBenefit: 1,
            unit: ' months',
            perUnit: 1,
            costMin: 10000,
            costMax: 120000,
            costStep: 5000,
            rateMin: 1500,
            rateMax: 15000,
            rateStep: 500
        },
        {
            intro: 'A new treatment for Multiple Sclerosis (Drug B) is being compared to the existing standard care (Drug A). Drug A reduces the average number of relapses per year by {a} at a cost of {costA}. Drug B reduces the average number of relapses by {b} per year at a cost of {costB}.',
            ask: 'What is the cost (in pounds) for each additional 0.1 reduction in the annual relapse rate achieved by using Drug B instead of Drug A? Give your answer as a whole number.',
            step3Label: 'Calculate cost per additional 0.1 unit',
            divisorText: '{units} \\text{ units}',
            minBenefit: 0.2,
            maxBenefit: 1.0,
            stepBenefit: 0.1,
            unit: '',
            perUnit: 0.1,
            costMin: 4000,
            costMax: 40000,
            costStep: 1000,
            rateMin: 500,
            rateMax: 5000,
            rateStep: 100
        }
    ];

    let sc, benefitA, benefitB, diffBenefit, units, costPerUnit, incCost, costA, costB;

    while (true) {
        sc = scenarios[getRandomInt(0, scenarios.length - 1)];

        const maxIdxA = Math.max(0, Math.floor((sc.maxBenefit - sc.minBenefit) / sc.stepBenefit) - 2);
        const idxA = getRandomInt(0, maxIdxA);
        benefitA = pickStepped(sc.minBenefit, sc.minBenefit + idxA * sc.stepBenefit, sc.stepBenefit);
        benefitB = pickStepped(benefitA + sc.stepBenefit, sc.maxBenefit, sc.stepBenefit);

        diffBenefit = roundTo(benefitB - benefitA, 4);
        units = Math.round(roundTo(diffBenefit / sc.perUnit, 4));

        if (units < 2 || units > 50) continue;

        costPerUnit = pickStepped(sc.rateMin, sc.rateMax, sc.rateStep);
        incCost = costPerUnit * units;
        costA = pickStepped(sc.costMin, sc.costMax, sc.costStep);
        costB = roundTo(costA + incCost, 2);

        if (costB > 0) break;
    }

    const fmtBenefit = val => `${val}${sc.unit}`;

    const introText = sc.intro
        .replace('{a}', fmtBenefit(benefitA))
        .replace('{b}', fmtBenefit(benefitB))
        .replace('{costA}', formatPounds(costA))
        .replace('{costB}', formatPounds(costB));

    const divisorExpr = sc.divisorText
        .replace('{diffBenefit}', String(diffBenefit))
        .replace('{units}', String(units));

    const step2Extra =
        sc.perUnit < 1
            ? ` <br />Since the question asks for each additional ${sc.perUnit}${sc.unit}, we note there are ${units} ${sc.perUnit}${sc.unit} units in a ${fmtBenefit(diffBenefit)} difference.`
            : '';

    const solution =
        `**Step 1: Calculate the incremental cost** <br />` +
        `${formatPounds(costB)} (Drug B) - ${formatPounds(costA)} (Drug A) = ${formatPounds(incCost)} <br />` +
        `<br />` +
        `**Step 2: Calculate the incremental benefit** <br />` +
        `${fmtBenefit(benefitB)} (Drug B) - ${fmtBenefit(benefitA)} (Drug A) = ${fmtBenefit(diffBenefit)}${step2Extra} <br />` +
        `<br />` +
        `**Step 3: ${sc.step3Label}** <br />` +
        `Using \\( \\frac{\\text{Incremental Cost}}{\\text{Incremental Benefit}} \\): <br />` +
        `\\( \\frac{${formatPounds(incCost)}}{${divisorExpr}} = ${formatPounds(costPerUnit)} \\) <br />` +
        `<br />` +
        `**Answer:** ${costPerUnit}`;

    return {
        id: q_id,
        question: `${introText} ${sc.ask}`,
        answer: costPerUnit,
        solution
    };
}

window.CurrentTestGenerators.push(generateIncrementalCostQuestion);


function generateLoadingBolusQuestion(q_id, roundToDecimalPlaces) {
    const dp = typeof roundToDecimalPlaces === 'number' ? roundToDecimalPlaces : 1;

    const scenarios = [
        {
            patientPrefix: 'A {age}-year-old patient weighing {weight} kg is admitted with a suspected acute ischaemic stroke.',
            drug: 'alteplase',
            dosePhrase: 'The prescribed dose of {drug} is {doseMicrog} microg/kg, with the initial {pct}% of the dose to be given as an intravenous bolus and the remainder as an infusion.',
            supplyPhrase: 'The pharmacy prepares a {conc} mg/mL {drug} solution.',
            ask: 'How many millilitres should be administered for the initial intravenous bolus injection? Give your answer to one decimal place.',
            step2Heading: 'Calculate the bolus dose (initial {pct}%)',
            step2Label: 'Bolus mg'
        },
        {
            patientPrefix: 'A {age}-year-old patient weighing {weight} kg is prescribed {drug} at a dose of {doseMicrog} microg/kg for thrombolysis.',
            drug: 'alteplase',
            dosePhrase: 'The clinical protocol specifies that {pct}% of the total dose is given as an initial stat injection, with the rest given as an infusion.',
            supplyPhrase: 'The nurses have a {conc} mg/mL solution available.',
            ask: 'How many millilitres of {drug} are required for the initial injection? Give your answer to one decimal place.',
            step2Heading: 'Calculate the bolus dose (initial {pct}%)',
            step2Label: 'Bolus mg'
        },
        {
            patientPrefix: 'A {age}-year-old patient weighing {weight} kg is admitted to A&E and prescribed a thrombolytic drug at a dose of {doseMicrog} microg/kg.',
            drug: 'thrombolytic drug',
            dosePhrase: 'The directions state that the initial {pct}% of the dose must be given by intravenous injection.',
            supplyPhrase: 'The drug is supplied in a concentration of {conc} mg/mL.',
            ask: 'How many millilitres should be administered for the bolus injection? Give your answer to one decimal place.',
            step2Heading: 'Calculate the bolus dose (initial {pct}%)',
            step2Label: 'Bolus mg'
        },
        {
            patientPrefix: 'A patient weighing {weight} kg is prescribed {drug} {doseMicrog} microg/kg for an acute clinical emergency.',
            drug: 'alteplase',
            dosePhrase: 'The protocol requires {pct}% of the total dose to be administered as an initial intravenous bolus.',
            supplyPhrase: 'The solution available has a concentration of {conc} mg/mL.',
            ask: 'What volume in millilitres should be given for this initial bolus? Give your answer to one decimal place.',
            step2Heading: 'Calculate the bolus dose (initial {pct}%)',
            step2Label: 'Bolus mg'
        },
        {
            patientPrefix: 'An {age}-year-old patient weighing {weight} kg is admitted with a suspected acute stroke.',
            drug: 'alteplase',
            dosePhrase: 'The prescribed dose of {drug} is {doseMicrog} microg/kg to be given over 60 minutes, with the initial {pct}% of the dose to be given by intravenous injection and the remainder by intravenous infusion.',
            supplyPhrase: 'The nurses have prepared a {conc} mg/mL {drug} solution.',
            ask: 'How many millilitres are given by intravenous injection? Give your answer to one decimal place.',
            step2Heading: 'Calculate the dose for intravenous injection (initial {pct}%)',
            step2Label: 'Injection mg'
        },
        {
            patientPrefix: 'A {age}-year-old patient weighing {weight} kg is prescribed {drug} at a dose of {doseMicrog} microg/kg for thrombolysis.',
            drug: 'alteplase',
            dosePhrase: 'The clinical guidelines specify that the initial {pct}% of the dose is given as an intravenous injection, with the rest given as an infusion.',
            supplyPhrase: 'The available solution has a concentration of {conc} mg/mL.',
            ask: 'How many millilitres should be administered for the initial injection? Give your answer to one decimal place.',
            step2Heading: 'Calculate the dose for intravenous injection (initial {pct}%)',
            step2Label: 'Injection mg'
        },
        {
            patientPrefix: 'A {age}-year-old patient weighing {weight} kg is admitted for emergency thrombolysis and is prescribed {drug} at a dose of {doseMicrog} microg/kg.',
            drug: 'alteplase',
            dosePhrase: 'The clinical trial protocol specifies that an initial {pct}% of the total dose should be given by intravenous injection, with the remainder given by infusion.',
            supplyPhrase: 'The nurses prepare a {conc} mg/mL {drug} solution.',
            ask: 'How many millilitres should be administered for the initial intravenous injection? Give your answer to one decimal place.',
            step2Heading: 'Calculate the dose for intravenous injection (initial {pct}%)',
            step2Label: 'Injection mg'
        },
        {
            patientPrefix: 'A patient weighing {weight} kg is prescribed a thrombolytic at a weight-based dose of {doseMicrog} microg/kg.',
            drug: 'thrombolytic',
            dosePhrase: 'The clinical guidelines for this specific trial require {pct}% of the dose to be given by initial intravenous injection.',
            supplyPhrase: 'The drug is supplied at a concentration of {conc} mg/mL.',
            ask: 'What volume in millilitres is required for this initial injection? Give your answer to one decimal place.',
            step2Heading: 'Calculate the dose for intravenous injection (initial {pct}%)',
            step2Label: 'Injection mg'
        }
    ];

    const dosesMicrog = [500, 600, 750, 800, 900];
    const percentages = [7.5, 8, 10, 12, 15, 18, 20, 25];
    const concentrations = [1, 2, 4, 5];

    let sc, age, weight, doseMicrog, pct, conc;
    let totalMicrog, totalMg, bolusMg, volumeMl, roundedAnswer;

    while (true) {
        sc = scenarios[getRandomInt(0, scenarios.length - 1)];
        age = getRandomInt(40, 88);
        weight = getRandomInt(45, 105);
        doseMicrog = dosesMicrog[getRandomInt(0, dosesMicrog.length - 1)];
        pct = percentages[getRandomInt(0, percentages.length - 1)];
        conc = concentrations[getRandomInt(0, concentrations.length - 1)];

        totalMicrog = weight * doseMicrog;
        totalMg = roundTo(totalMicrog / 1000, 4);
        bolusMg = roundTo(totalMg * (pct / 100), 4);
        volumeMl = roundTo(bolusMg / conc, 6);
        roundedAnswer = roundTo(volumeMl, dp);

        // Keep denominator/multiplier ratios non-trivial and avoid zero/tricky boundary rounding
        const exactAtDp = Math.abs(volumeMl - roundedAnswer) < 1e-9;
        const halfwayCase = Math.abs(Math.abs(volumeMl * Math.pow(10, dp)) % 1 - 0.5) < 1e-6;
        if (roundedAnswer > 0 && (!exactAtDp || halfwayCase)) break;
    }

    const pctFraction = roundTo(pct / 100, 4);
    const formattedAnswer = roundedAnswer.toFixed(dp);
    const needsRoundingNote = Math.abs(volumeMl - roundedAnswer) >= 1e-9;

    const fill = str =>
        str
            .replace(/\{age\}/g, String(age))
            .replace(/\{weight\}/g, String(weight))
            .replace(/\{drug\}/g, sc.drug)
            .replace(/\{doseMicrog\}/g, String(doseMicrog))
            .replace(/\{pct\}/g, String(pct));

    const questionText = `${fill(sc.patientPrefix)} ${fill(sc.dosePhrase)} ${fill(sc.supplyPhrase).replace('{conc}', String(conc))} ${fill(sc.ask)}`;
    const step2Head = fill(sc.step2Heading);
    const answerLine = needsRoundingNote
        ? `**Answer:** ${formattedAnswer} (Rounded to one decimal place)`
        : `**Answer:** ${formattedAnswer}`;

    const solution =
        `**Step 1: Calculate the total dose (Need)** <br />` +
        `Total microg = ${weight} kg x ${doseMicrog} microg/kg = ${formatNumberWithCommas(totalMicrog)} microg <br />` +
        `Total mg = ${formatNumberWithCommas(totalMicrog)} / 1,000 = ${totalMg} mg <br />` +
        `<br />` +
        `**Step 2: ${step2Head}** <br />` +
        `${sc.step2Label} = ${totalMg} mg x ${pctFraction} = ${bolusMg} mg <br />` +
        `<br />` +
        `**Step 3: Using \\( \\frac{\\text{Need}}{\\text{Have}} \\times \\text{Supplied In} \\)** <br />` +
        `\\( \\frac{${bolusMg} \\text{ mg}}{${conc} \\text{ mg}} \\times 1 \\text{ mL} = ${volumeMl} \\text{ mL} \\) <br />` +
        `<br />` +
        `${answerLine}`;

    return {
        id: q_id,
        question: questionText,
        answer: Number(formattedAnswer),
        solution
    };
}

window.CurrentTestGenerators.push(generateLoadingBolusQuestion);
