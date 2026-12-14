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
