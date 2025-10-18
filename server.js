const express = require('express');
const bodyParser = require('body-parser');
const { PDFDocument,rgb,StandardFonts } = require('pdf-lib');
const fs = require('fs');
const path = require('path');
const axios = require('axios');
const FormData = require('form-data');
const { Console } = require('console');
const app = express();
const mongoose = require('mongoose');


//mongodb connection

mongoose.connect('mongodb://localhost:27017/Historical_data_for_candidates', {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
.then(() => console.log(' MongoDB Connected'))
.catch(err => console.error('Connection error:', err));
const candidateSchema = new mongoose.Schema(
  {
    Id: { type: String, required: true },
    Test_Date: { type: String, required: true },
    Test_Time: { type: String }, // optional unless required

    Age: { type: Number, required: true },
    Weight_INLKG: { type: Number, required: true },
    Height: { type: Number, required: true },
    Gender: { type: String, enum: ['Male', 'Female'], required: true },

    pbfValue: { type: Number },
    Body_Fat_Mass_INLKG: { type: Number },
    smmValuedb: { type: Number },

    Total_Body_Water_INLKG: { type: Number },
    Total_Body_Water_InPercent: { type: Number },

    Protein_INLKG: { type: Number },
    Protein_InPercent: { type: Number },

    Minerals_INLKG: { type: Number },
    Minerals_InPercent: { type: Number },

    WhrValue: { type: Number },
    VflValue: { type: Number },
    smiValue: {type:Number},
    ffmValue:{type:Number},
    bmiValuedb: { type: Number }
  },
  { timestamps: true }
);


//  3rd arg forces exact collection name
const Candidate = mongoose.model('Candidate', candidateSchema, 'Historical_data_for_each_candidate');

app.use(bodyParser.json());
app.post('/fill-pdf', async (req, res) => {
  try {
    const data = req.body;
    const { Id:userId, phone } = req.body;

  

inputs=[   
  {Bary:540,bmiValue: parseFloat(28.9), specialrange: { from: 20, to: 30 }},
  {Bary:515,smiValue: parseFloat(17.9) ,specialrange: { from: 10, to: 20 }},
  {Bary:490,VflValue: parseFloat(10.0), specialrange: { from: 6, to: 10 }},
  {Bary:464,WhrValue: parseFloat(1.00), specialrange: { from: 0.85, to: 0.95 }},

  {Bary:381,smmValue: parseFloat(50.0), specialrange: { from: 35, to: 45 }},
  {Bary:356,pbfValue: parseFloat(16.0), specialrange: { from: 10, to: 20 }},
  {Bary:331,ffmValue: parseFloat(105.0), specialrange: { from: 80, to: 90 }},

  {Bary:649,rightArmValue: parseFloat(100.0), specialrange: { from: 90, to: 110 }},
  {Bary:623,leftArmValue: parseFloat(125.0), specialrange: { from: 90, to: 110 }},
  {Bary:598,trunkValue: parseFloat(147.3), specialrange: { from: 90, to: 110 }},
  {Bary:573,rightLegValue: parseFloat(125.5), specialrange: { from: 90, to: 110 }},
  {Bary:547,leftLegValue: parseFloat(111.3), specialrange: { from: 90, to: 110 }},

  {Bary:465,rightArmValue: parseFloat(160.0), specialrange: { from: 80, to: 120 }},
  {Bary:440,leftArmValue: parseFloat(175.5), specialrange: { from: 80, to: 120 }},
  {Bary:413,trunkValue: parseFloat(190.0), specialrange: { from: 80, to: 120 }},
  {Bary:388,rightLegValue: parseFloat(200.7), specialrange: { from: 80, to: 120 }},
  {Bary:361,leftLegValue: parseFloat(220.8), specialrange: { from: 80, to: 120 }}
]
  
const { Id, Age, Weight_INLKG, Height, Gender, Test_Date,Test_Time,Body_Fat_Mass_INLKG,Total_Body_Water_INLKG,Total_Body_Water_InPercent,Protein_INLKG,Protein_InPercent,Minerals_INLKG,Minerals_InPercent  } = req.body;
const bmiValuedb = inputs.find(i => 'bmiValue' in i)?.bmiValue;
const smmValuedb = inputs.find(i => 'smmValue' in i)?.smmValue;
const pbfValue = inputs.find(i => 'pbfValue' in i)?.pbfValue;
const VflValue = inputs.find(i => 'VflValue' in i)?.VflValue;
const WhrValue = inputs.find(i => 'WhrValue' in i)?.WhrValue;
const smiValue = inputs.find(i => 'smiValue' in i)?.smiValue;
const ffmValue = inputs.find(i => 'ffmValue' in i)?.ffmValue;




    if (!Id || !Age || !Weight_INLKG || !Height || !Gender || !Test_Date || !Test_Time || !Body_Fat_Mass_INLKG || !Total_Body_Water_INLKG || !Total_Body_Water_InPercent || !Protein_INLKG || !Protein_InPercent || !Minerals_INLKG || !Minerals_InPercent) {
       res.status(400).json({ error: 'Missing required fields' });
    }
    const previousEntry = await Candidate.find({ Id }).sort({ createdAt: -1 }).limit(7);


    const newCandidate = await Candidate.create({
      Id,
      Test_Date,
      Test_Time,
      Age,
      Weight_INLKG,
      Height,
      Gender,
      pbfValue,
      Body_Fat_Mass_INLKG,
      smmValuedb,
      Total_Body_Water_INLKG,
      Total_Body_Water_InPercent,
      Protein_INLKG,
      Protein_InPercent,
      Minerals_INLKG,
      Minerals_InPercent,
      WhrValue,
      VflValue,
      smiValue,
      ffmValue,
      bmiValuedb,
    });

    
  const formPdfBytes = fs.readFileSync('pages 24-7+.pdf'); // Load your PDF file
  const pdfDoc = await PDFDocument.load(formPdfBytes);    // Load PDF into pdf-lib
const boldFont = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
  const form = pdfDoc.getForm();                           // Access the form fields in PDF
  //function for entry of each textfield
  function getEntryValue(entry, index) {
  switch (index) {
    
    case 0: return entry.Test_Date || '';
    case 1: return entry.Test_Time || '';
    case 2: return entry.Weight_INLKG?.toString() || '';
    case 3: return entry.pbfValue?.toFixed(1) || '';
    case 4: return entry.Body_Fat_Mass_INLKG?.toFixed(1) || '';
    case 5: return entry.ffmValue?.toFixed(1) || '';
    case 6: return entry.smiValue?.toFixed(1) || '';
    case 7: return entry.Total_Body_Water_INLKG?.toFixed(1) || '';
    case 8: return entry.Total_Body_Water_InPercent?.toFixed(1) || '';
    case 9: return entry.Protein_INLKG?.toFixed(1) || '';
    case 10: return entry.Protein_InPercent?.toFixed(1) || '';
    case 11: return entry.Minerals_INLKG?.toFixed(1) || '';
    case 12: return entry.Minerals_InPercent?.toFixed(1) || '';
    case 13: return entry.smmValuedb?.toFixed(1) || '';
    case 14: return entry.WhrValue?.toFixed(2) || '';
    case 15: return entry.VflValue?.toFixed(1) || '';

    case 16: return entry.bmiValuedb?.toFixed(1) || '';
    default: return '';
  }
}
  if (previousEntry.length > 0) {
  previousEntry.forEach((entry, entryIndex) => {
  let start, increment;

  // Decide start and increment based on entry index
  if (entryIndex === 0) {
    start = 86; increment = 2;
  } else if (entryIndex === 1) {
    start = 87; increment = 2;
  } else if (entryIndex === 2) {
    start = 1; increment = 1;
  } else if (entryIndex === 3) {
    start = 18; increment = 1;
  } else if (entryIndex === 4) {
    start = 35; increment = 1;
  } else if (entryIndex === 5) {
    start = 52; increment = 1;
  } else if (entryIndex === 6) {
    start = 69; increment = 1;
  }

  // Loop through 17 fields for this entry
  for (let i = 0; i < 17; i++) {
    const fieldNumber = start + i * increment;
    const fieldName = `Text Field ${fieldNumber}`;
    const value = getEntryValue(entry, i);

    try {
      form.getTextField(fieldName).setText(value);
    } catch (e) {
      console.warn(`⚠️ Field ${fieldName} not found or error setting value:`, e.message);
    }
  }
});

} 
else {
  console.log(`🆕 No previous entries for ID: ${Id}`);
}

/*form.getTextField("Text Field 87").setText(previousEntry[0].Test_Date.toString());
form.getTextField("Text Field 88").setText(previousEntry[0].Test_Date.toString());
form.getTextField("Text Field 89").setText(previousEntry[0].Test_Date.toString());
form.getTextField("Text Field 19").setText(previousEntry.Test_Date);
form.getTextField("Text Field 90").setText(previousEntry[0].Weight_INLKG.toString());
form.getTextField("Text Field 91").setText(previousEntry[0].Weight_INLKG.toString());
form.getTextField("Text Field 92").setText(previousEntry[0].Weight_INLKG.toString());
form.getTextField("Text Field 93").setText(previousEntry[0].Weight_INLKG.toString());
form.getTextField("Text Field 94").setText(previousEntry[0].Weight_INLKG.toString());
form.getTextField("Text Field 119").setText(previousEntry[0].Weight_INLKG.toString());
form.getTextField("Text Field 110").setText(previousEntry[0].Weight_INLKG.toString());
form.getTextField("Text Field 85").setText(previousEntry[0].Test_Date.toString());
form.getTextField("Text Field 84").setText(previousEntry[0].Test_Date.toString());
form.getTextField("Text Field 80").setText(previousEntry[0].Weight_INLKG.toString());
form.getTextField("Text Field 75").setText(previousEntry[0].Weight_INLKG.toString());
form.getTextField("Text Field 65").setText(previousEntry[0].Weight_INLKG.toString());
form.getTextField("Text Field 64").setText(previousEntry[0].Weight_INLKG.toString());
form.getTextField("Text Field 34").setText(previousEntry[0].Weight_INLKG.toString());
form.getTextField("Text Field 25").setText(previousEntry[0].Weight_INLKG.toString());
form.getTextField("Text Field 26").setText(previousEntry[0].Weight_INLKG.toString());
form.getTextField("Text Field 20").setText(previousEntry[0].Weight_INLKG.toString());
form.getTextField("Text Field 9").setText(previousEntry[0].Weight_INLKG.toString());
*/



form.getTextField("Text Field 127").setText(data.Id);//ID 
form.getTextField("Text Field 128").setText(data.Height);//height
form.getTextField("Text Field 129").setText(data.Age);//Age
form.getTextField("Text Field 130").setText(data.Gender);//Gender
form.getTextField("Text Field 131").setText(data.Test_Date);//date
form.getTextField("Text Field 132").setText(data.Test_Time);//Time
form.getTextField("Text Field 133").setText(data.Actual_Weight);//Actual weight

form.getTextField("Text Field 134").setText(data.Target_Weight);//Target weight
form.getTextField("Text Field 135").setText(data.Basal_Metabolic_Rate);//BMR
form.getTextField("Text Field 136").setText(data.Weight_Control);//weight Control
form.getTextField("Text Field 137").setText(data.Fat_Control);//fat control
form.getTextField("Text Field 138").setText(data.Muscle_Control);//muscle control

form.getTextField("Text Field 139").setText(data.Total_Body_Water_INLKG);
form.getTextField("Text Field 140").setText(data.Protein_INLKG);
form.getTextField("Text Field 141").setText(data.Minerals_INLKG);//minerals in L KG
form.getTextField("Text Field 142").setText(data.Body_Fat_Mass_INLKG);//Body fat mass in L KG
form.getTextField("Text Field 143").setText(data.Weight_INLKG);// weight in L kg

form.getTextField("Text Field 144").setText(data.Total_Body_Water_InPercent);
form.getTextField("Text Field 145").setText(data.Protein_InPercent);
form.getTextField("Text Field 146").setText(data.Minerals_InPercent);
form.getTextField("Text Field 147").setText(data.Body_Fat_Mass_InPercent);
form.getTextField("Text Field 148").setText(data.Weight_InPercent);


  // Fill form fields by name with data
  const fields = form.getFields();
  const fieldNames = fields.map(field => field.getName());

  console.log("Editable field names:", fieldNames.length);
 

// for horizontal blocks
 const weightKg = 113;      //  weight in kg
const heightCm = 170;     //  height in cm

const heightM = heightCm / 100;

 bmi = weightKg / (heightM * heightM);
 bmiValue = parseFloat(bmi);
bmi2=parseFloat(25.6);
bmi3=9.67
 smm=17
 smmValue=parseFloat(smm);

pageOne = pdfDoc.getPages()[0];
pageTwo = pdfDoc.getPages()[1];
//scale point
// point=10.0
// pageOne.drawText(`${point.toFixed(1)}`, {
//   x:212,
//   y:551,
//   size: 7,
  
//   transform: [3, 0, 0, 1, 193, 213],
//   color: rgb(0, 0, 0),
// });
// point+=5
// pageOne.drawText(`${point.toFixed(1)}`, {
//   x:242,
//   y:551,
//   size: 7,
  
//   transform: [3, 0, 0, 1, 193, 213],
//   color: rgb(0, 0, 0),
// });
// point+=3.5
// pageOne.drawText(`${point.toFixed(1)}`, {
//   x:273,
//   y:551,
//   size: 7,
  
//   transform: [3, 0, 0, 1, 193, 213],
//   color: rgb(0, 0, 0),
// });
// point+=3.5
// pageOne.drawText(`${point.toFixed(1)}`, {
//   x:304,
//   y:551,
//   size: 7,
  
//   transform: [3, 0, 0, 1, 193, 213],
//   color: rgb(0, 0, 0),
// });
// point+=3
// pageOne.drawText(`${point.toFixed(1)}`, {
//   x:335,
//   y:551,
//   size: 7,
  
//   transform: [3, 0, 0, 1, 193, 213],
//   color: rgb(0, 0, 0),
// });
// point+=5
// pageOne.drawText(`${point.toFixed(1)}`, {
//   x:366,
//   y:551,
//   size: 7,
  
//   transform: [3, 0, 0, 1, 193, 213],
//   color: rgb(0, 0, 0),
// });
// point+=5
// pageOne.drawText(`${point.toFixed(1)}`, {
//   x:396,
//   y:551,
//   size: 7,
  
//   transform: [3, 0, 0, 1, 193, 213],
//   color: rgb(0, 0, 0),
// });
// point+=5
// pageOne.drawText(`${point.toFixed(1)}`, {
//   x:427,
//   y:551,
//   size: 7,
  
//   transform: [3, 0, 0, 1, 193, 213],
//   color: rgb(0, 0, 0),
// });
// point+=5
// pageOne.drawText(`${point.toFixed(1)}`, {
//   x:458,
//   y:551,
//   size: 7,
  
//   transform: [3, 0, 0, 1, 193, 213],
//   color: rgb(0, 0, 0),
// });
// point+=5
// pageOne.drawText(`${point.toFixed(1)}`, {
//   x:489,
//   y:551,
//   size: 7,
  
//   transform: [3, 0, 0, 1, 193, 213],
//   color: rgb(0, 0, 0),
// });
// point+=5
// pageOne.drawText(`${point.toFixed(1)}`, {
//   x:520,
//   y:551,
//   size: 7,
  
//   transform: [3, 0, 0, 1, 193, 213],
//   color: rgb(0, 0, 0),
// });

const RAL7030 = rgb(147 / 255, 147 / 255, 136 / 255);//stone grey
                   
const RAL7016 = rgb(56 / 255, 62 / 255, 66 / 255)//antharacite grey
// Updated scale points as per design
const scaleBreaks = [5,10,15,20, 25, 30, 35, 40, 45, 50, 55,60];// input
const scaleBreaksBmi = [5,10,15,18.5, 22, 25,30, 35, 40, 45, 50, 55];// input
const scaleBreaksSmi = [-5,0,5,10,15,20, 25, 30, 35, 40, 45, 50];// input
//const scaleBreaksffm = [-5,0,5,10,15,20, 25, 30, 35, 40, 45, 50];
const scaleBreaksSegmentLean = [60,70,80,90,100,110,120,130,140,150,160,170];
const scaleBreaksSegmentFat = [20,40,60,80,100,120,140,160,180,200,220,240];
const scaleBreaksffm = [65,70,75,80,85,90,95,100,105,110,115,120];
const scaleBreaksSmm = [20, 25, 30, 35, 40, 45, 50,55,60,65,70,75];
const scaleBreaksWhr = [0.70, 0.75,0.80,0.85,0.90,0.95,1.00,1.05,1.10,1.15,1.20,1.25];
const scaleBreaksVfl = [0,2, 4, 6, 8, 10, 12, 14,16,18,20,22];

function ScaleCreation({pointX,pointY,page,scaleBreaks,index}){
  contain =0
  for (i=1;i<12;i++){

    if(index==1 || index==5){
switch(i){ 
      case 1:
        contain=4
        pointX+=contain
        break;
      case 2:  
        contain=3
        pointX+=contain
        break; 
}
page.drawText(`${scaleBreaks[i]}`, {
  x:pointX,
  y:pointY,
  size: 7,
  
  transform: [3, 0, 0, 1, 193, 213],
  color: rgb(0, 0, 0),
});
pointX-=contain;

pointX+=31
contain=0
continue;
    }
 if(index==2){
switch(i){ 
      case 1:
        contain=3
        pointX+=contain
        break;
      case 2:  
        contain=3
        pointX+=contain
        break; 
        case 3:
        contain=3
        pointX+=contain
        break;
      case 4:  
        contain=3
        pointX+=contain
        break; 
}
page.drawText(`${scaleBreaks[i]}`, {
  x:pointX,
  y:pointY,
  size: 7,
  
  transform: [3, 0, 0, 1, 193, 213],
  color: rgb(0, 0, 0),
});
pointX-=contain;

pointX+=31
contain=0
continue;
    }

    page.drawText(`${scaleBreaks[i]}`, {
  x:pointX,
  y:pointY,
  size: 7,
  
  transform: [3, 0, 0, 1, 193, 213],
  color: rgb(0, 0, 0),
});
pointX+=31

  }
}
ScaleCreation({pointX:212,pointY:551,page:pageOne,scaleBreaks:scaleBreaksBmi,index:0 })
ScaleCreation({pointX:212,pointY:525,page:pageOne,scaleBreaks:scaleBreaksSmi,index:1})
ScaleCreation({pointX:212,pointY:500,page:pageOne,scaleBreaks:scaleBreaksVfl,index:2})
ScaleCreation({pointX:212,pointY:474,page:pageOne,scaleBreaks:scaleBreaksWhr,index:3})
ScaleCreation({pointX:212,pointY:390,page:pageOne,scaleBreaks:scaleBreaksSmm,index:4})
ScaleCreation({pointX:212,pointY:365,page:pageOne,scaleBreaks:scaleBreaksSmi,index:5})
ScaleCreation({pointX:212,pointY:340,page:pageOne,scaleBreaks:scaleBreaksffm,index:6})
ScaleCreation({pointX:212,pointY:659,page:pageTwo,scaleBreaks:scaleBreaksSegmentLean,index:7})
ScaleCreation({pointX:212,pointY:634,page:pageTwo,scaleBreaks:scaleBreaksSegmentLean,index:8})
ScaleCreation({pointX:212,pointY:608,page:pageTwo,scaleBreaks:scaleBreaksSegmentLean ,index:9})
ScaleCreation({pointX:212,pointY:582,page:pageTwo,scaleBreaks:scaleBreaksSegmentLean ,index:10})
ScaleCreation({pointX:212,pointY:556,page:pageTwo,scaleBreaks:scaleBreaksSegmentLean ,index:11})

ScaleCreation({pointX:212,pointY:474,page:pageTwo,scaleBreaks:scaleBreaksSegmentFat ,index:12})
ScaleCreation({pointX:212,pointY:449,page:pageTwo,scaleBreaks:scaleBreaksSegmentFat ,index:13})
ScaleCreation({pointX:212,pointY:423,page:pageTwo,scaleBreaks:scaleBreaksSegmentFat ,index:14})
ScaleCreation({pointX:212,pointY:397,page:pageTwo,scaleBreaks:scaleBreaksSegmentFat ,index:15})
ScaleCreation({pointX:212,pointY:371,page:pageTwo,scaleBreaks:scaleBreaksSegmentFat ,index:16})


const barX = 188;//input
const maxBarWidth = 328;//input

function BarCreation({barX,barY,maxBarWidth,page,inputValue,scaleBreaks,specialRange}){

const gap = 1; // 1px gap at each scale point 
const totalRange = scaleBreaks[scaleBreaks.length - 1] - scaleBreaks[0];
const segmentCount = scaleBreaks.length - 1;

let currentX = barX;
let labelX = barX;

for (let i = 0; i < segmentCount; i++) {
  const from = scaleBreaks[i];
  const to = scaleBreaks[i + 1];
  const range = to - from;

  // Width proportional to value range (excluding gap)
   boxWidth = (range / totalRange) * maxBarWidth  ;
 //if (i==0){  boxWidth=boxWidth-3.2}
   console.log(boxWidth)
  // Draw gap (except for the very first box)
  if (i > 0) {

    currentX += gap;
  }
  const isSpecialGrayRange = specialRange && from >= specialRange.from && to <= specialRange.to;
  const fillColor = isSpecialGrayRange ? RAL7030 :RAL7016 ;
//console.log(fillColor)
  if (inputValue >= to) {
    // Fully filled box (black)
    page.drawRectangle({
      x: currentX,
      y: barY,
      width: boxWidth,
      height: 7,
      color: fillColor,
      borderColor: rgb(0.6, 0.6, 0.6),
      borderWidth: 0,
    });
    labelX = currentX + boxWidth;
    currentX += boxWidth;

  } else if (inputValue >= from && inputValue < to) {
    // Partially filled (gray)
    const progress = (inputValue - from) / (to - from);
    
    const partialWidth = boxWidth * progress;

    // Filled part
    page.drawRectangle({
      x: currentX,
      y: barY,
      width: partialWidth,
      color: fillColor,
      height: 7,
      borderColor: rgb(0.6, 0.6, 0.6),
      borderWidth: 0,
    });
  
    labelX = currentX + partialWidth;
    break; // Stop after the current segment
  }
}

// BMI text label next to the filled area
page.drawText(`${inputValue.toFixed(1)}`, {
  x: labelX + 5,
  y: barY,
  size: 10,
  color: rgb(0, 0, 0),
});
}

BarCreation({barX,barY:inputs[0].Bary,maxBarWidth,page:pageOne,inputValue:inputs[0].bmiValue,scaleBreaks,specialRange:inputs[0].specialrange})
BarCreation({barX,barY:inputs[1].Bary,maxBarWidth,page:pageOne,inputValue:inputs[1].smiValue,scaleBreaks:scaleBreaksSmi,specialRange:inputs[1].specialrange})
BarCreation({barX,barY:inputs[2].Bary,maxBarWidth,page:pageOne,inputValue:inputs[2].VflValue,scaleBreaks:scaleBreaksVfl,specialRange:inputs[2].specialrange})
BarCreation({barX,barY:inputs[3].Bary,maxBarWidth,page:pageOne,inputValue:inputs[3].WhrValue,scaleBreaks:scaleBreaksWhr,specialRange:inputs[3].specialrange})
BarCreation({barX,barY:inputs[4].Bary,maxBarWidth,page:pageOne,inputValue:inputs[4].smmValue,scaleBreaks:scaleBreaksSmm,specialRange:inputs[4].specialrange})
BarCreation({barX,barY:inputs[5].Bary,maxBarWidth,page:pageOne,inputValue:inputs[5].pbfValue,scaleBreaks:scaleBreaksSmi,specialRange:inputs[5].specialrange})
BarCreation({barX,barY:inputs[6].Bary,maxBarWidth,page:pageOne,inputValue:inputs[6].ffmValue,scaleBreaks:scaleBreaksffm,specialRange:inputs[6].specialrange})

BarCreation({barX,barY:inputs[7].Bary,maxBarWidth,page:pageTwo,inputValue:inputs[7].rightArmValue,scaleBreaks:scaleBreaksSegmentLean,specialRange:inputs[7].specialrange})
BarCreation({barX,barY:inputs[8].Bary,maxBarWidth,page:pageTwo,inputValue:inputs[8].leftArmValue,scaleBreaks:scaleBreaksSegmentLean,specialRange:inputs[8].specialrange})
BarCreation({barX,barY:inputs[9].Bary,maxBarWidth,page:pageTwo,inputValue:inputs[9].trunkValue,scaleBreaks:scaleBreaksSegmentLean,specialRange:inputs[9].specialrange})
BarCreation({barX,barY:inputs[10].Bary,maxBarWidth,page:pageTwo,inputValue:inputs[10].rightLegValue,scaleBreaks:scaleBreaksSegmentLean,specialRange:inputs[10].specialrange})
BarCreation({barX,barY:inputs[11].Bary,maxBarWidth,page:pageTwo,inputValue:inputs[11].leftLegValue,scaleBreaks:scaleBreaksSegmentLean,specialRange:inputs[11].specialrange})

BarCreation({barX,barY:inputs[12].Bary,maxBarWidth,page:pageTwo,inputValue:inputs[12].rightArmValue,scaleBreaks:scaleBreaksSegmentFat,specialRange:inputs[12].specialrange})
BarCreation({barX,barY:inputs[13].Bary,maxBarWidth,page:pageTwo,inputValue:inputs[13].leftArmValue,scaleBreaks:scaleBreaksSegmentFat,specialRange:inputs[13].specialrange})
BarCreation({barX,barY:inputs[14].Bary,maxBarWidth,page:pageTwo,inputValue:inputs[14].trunkValue,scaleBreaks:scaleBreaksSegmentFat,specialRange:inputs[14].specialrange})
BarCreation({barX,barY:inputs[15].Bary,maxBarWidth,page:pageTwo,inputValue:inputs[15].rightLegValue,scaleBreaks:scaleBreaksSegmentFat,specialRange:inputs[15].specialrange})
BarCreation({barX,barY:inputs[16].Bary,maxBarWidth,page:pageTwo,inputValue:inputs[16].leftLegValue,scaleBreaks:scaleBreaksSegmentFat,specialRange:inputs[16].specialrange})
// for female
/*if (data.Gender=='Female' && data.Age > 64){
  Seg_Fat_Arms = (0.09 *data.Body_Fat_Mass_INLKG) - (0.069*bmi + 0.00005) * (data.Age + 1.096)
  Seg_Fat_Legs = -0.629 + (0.162 *bmi) + (0.037 *data.Body_Fat_Mass_INLKG) - (0.022 *data.Age )
  console.log('The segment fat analysis is: ',Seg_Fat_Arms)
}

else if (data.Gender=='Female' && (data.Age>=18 && data.Age <= 64)){
  Seg_Fat_Arms = -0.74 + (0.077 *data.Body_Fat_Mass_INLKG) + (0.013*bmi) + (0.001* data.Age)
  Seg_Fat_Legs = 1.53 + (0.009 *bmi) + (0.072 *data.Body_Fat_Mass_INLKG) - (0.009* data.Age)
  console.log('The segment fat analysis is: ',Seg_Fat_Arms)
}
else if (data.Gender=='Female' && data.Age < 18){
  Seg_Fat_Arms = 1.407 + (0.088 *data.Body_Fat_Mass_INLKG) - (0.083*bmi) + (0.007* data.Age)
  Seg_Fat_Legs = 14.788 - (0.469*bmi) - (0.023 *data.Body_Fat_Mass_INLKG) + (0.013 *data.Age)
  console.log('The segment fat analysis is: ',Seg_Fat)
}
  */
//for Male
if (data.Gender=='Male' && data.Age > 64){
  Seg_Fat_Arms = 0.923 + (0.0001 *data.Age) - (0.07*bmi) + (0.102 *data.Body_Fat_Mass_INLKG)
  Seg_Fat_Legs = 0.919 + (0.005 *data.Age) - (0.029 *bmi) + (0.114 *data.Body_Fat_Mass_INLKG)
  Seg_Fat_Trunk= -5.599 - (0.002 *data.Age) + (0.219*bmi) + (0.547 *data.Body_Fat_Mass_INLKG)

  console.log('The segment fat analysis of Arms is: ',Seg_Fat_Arms)
  console.log('The segment fat analysis of Legs is: ',Seg_Fat_Legs)
  console.log('The segment fat analysis of trunk is: ',Seg_Fat_Trunk)
}
else if(data.Gender=='Male' && (data.Age >= 18 && data.Age<=64)){
  Seg_Fat_Arms =  -0.634 - (0.005 *data.Age) + (0.006 *bmi) + (0.093*data.Body_Fat_Mass_INLKG)
  Seg_Fat_Legs = (0.685 *data.Age) + (0.0001* data.Age) - (0.021 *bmi) + (0.139 *data.Body_Fat_Mass_INLKG)
  Seg_Fat_Trunk= -0.691 + (0.007 *data.Age) + (0.016*bmi) + (0.530 *data.Body_Fat_Mass_INLKG)
   console.log('The segment fat analysis of Arms is: ',Seg_Fat_Arms)
  console.log('The segment fat analysis of Legs is: ',Seg_Fat_Legs)
  console.log('The segment fat analysis of trunk is: ',Seg_Fat_Trunk)
  console.log('the bmi value is: ',bmi)
}
else if(data.Gender=='Male' && data.Age < 18 ){
  Seg_Fat_Arms =  0.980 - (0.007 *data.Age) -( 0.068*bmi)  + (0.099 *data.Body_Fat_Mass_INLKG)
  Seg_Fat_Legs = -5.596 - (0.005*data.Age) + (0.189*bmi) + (0.187 *data.Body_Fat_Mass_INLKG)
  Seg_Fat_Trunk=  5.712 + (0.006 *data.Age) - (0.165*bmi) + (0.457*data.Body_Fat_Mass_INLKG)

   console.log('The segment fat analysis of Arms is: ',Seg_Fat_Arms)
   console.log('The segment fat analysis of Legs is: ',Seg_Fat_Legs)
   console.log('The segment fat analysis of trunk is: ',Seg_Fat_Trunk)
}
let category = '';
if (bmi3 < 18.5) {
  category = 'Normal';
} else if (bmi3 <= 25) {
  category = 'Normal';
} else {
  category = 'Over';
}
//left body
//left arm
// 4. Draw the number (bmi)
pageTwo.drawText(`${bmi2.toFixed(2)} kg`, {
  x:193,
  y:213,
  size: 11,
  transform: [3, 0, 0, 1, 193, 213],
  color: rgb(1, 1, 1),
});
// 5. Draw the category label below it
pageTwo.drawText(category, {
  x :193,
  y: 200, // 20 units below the number
  size: 11,
  color: rgb(1, 1, 1),
});
//right arm
pageTwo.drawText(`${bmi2.toFixed(2)} kg`, {
  x:88,
  y:213,
  size: 11,
  transform: [3, 0, 0, 1, 83, 213],
  color: rgb(1, 1, 1),
});
// 5. Draw the category label below it
pageTwo.drawText(category, {
  x :88,
  y: 200, // 20 units below the number
  size: 11,
  color: rgb(1, 1, 1),
});
//middle
pageTwo.drawText(`${bmi2.toFixed(1)} kg`, {
  x:142,
  y:183,
  size: 11,
  transform: [3, 0, 0, 1, 83, 213],
  color: rgb(0, 0, 0),
});
// 5. Draw the category label below it
pageTwo.drawText(category, {
  x :143,
  y: 170, // 20 units below the number
  size: 11,
  color: rgb(0, 0, 0),
});
//left leg
pageTwo.drawText(`${bmi3.toFixed(2)} kg`, {
  x:98,
  y:77,
  size: 11,
  transform: [3, 0, 0, 1, 83, 213],
  color: rgb(1, 1, 1),
});
// 5. Draw the category label below it
pageTwo.drawText(category, {
  x :98,
  y: 63, // 20 units below the number
  size: 11,
  color: rgb(1, 1, 1),
});
//right leg
pageTwo.drawText(`${bmi3.toFixed(2)} kg`, {
  x:186,
  y:77,
  size: 11,
  transform: [3, 0, 0, 1, 83, 213],
  color: rgb(1, 1, 1),
});
// 5. Draw the category label below it
pageTwo.drawText(category, {
  x :186,
  y: 63, // 20 units below the number
  size: 11,
  color: rgb(1, 1, 1),
});
//right body
//left arm
pageTwo.drawText(`${bmi3.toFixed(1)} kg`, {
  x:380,
  y:265,
  size: 11,
  transform: [3, 0, 0, 1, 193, 213],
  color: rgb(1, 1, 1),
});
// 5. Draw the category label below it
pageTwo.drawText(category, {
  x :380,
  y: 252, // 20 units below the number
  size: 11,
  color: rgb(1, 1, 1),
});
//right arm
pageTwo.drawText(`${bmi3.toFixed(1)} kg`, {
  x:460,
  y:265,
  size: 11,
  transform: [3, 0, 0, 1, 83, 213],
  color: rgb(1, 1, 1),
});

// 5. Draw the category label below it
pageTwo.drawText(category, {
  x :460,
  y: 252, // 20 units below the number
  size: 11,
  color: rgb(1, 1, 1),
});
//middle
pageTwo.drawText(`${bmi2.toFixed(1)} kg`, {
  x:418,
  y:183,
  size: 11,
  transform: [3, 0, 0, 1, 83, 213],
  color: rgb(0, 0, 0),
});

// 5. Draw the category label below it
pageTwo.drawText(category, {
  x :418,
  y: 170, // 20 units below the number
  size: 11,
  color: rgb(0, 0, 0),
});
//left leg
pageTwo.drawText(`${bmi3.toFixed(1)} kg`, {
  x:376,
  y:77,
  size: 11,
  transform: [3, 0, 0, 1, 83, 213],
  color: rgb(1, 1, 1),
});

// 5. Draw the category label below it
pageTwo.drawText(category, {
  x :376,
  y: 63, // 20 units below the number
  size: 11,
  color: rgb(1, 1, 1),
});
//right leg
pageTwo.drawText(`${bmi3.toFixed(1)} kg`, {
  x:463,
  y:77,
  size: 11,
  transform: [3, 0, 0, 1, 83, 213],
  color: rgb(1, 1, 1),
});

// 5. Draw the category label below it
pageTwo.drawText(category, {
  x :463,
  y: 63, // 20 units below the number
  size: 11,
  color: rgb(1, 1, 1),
});
form.flatten();
  const pdfBytes = await pdfDoc.save();      
                // Save the filled PDF to bytes
 // Write the new PDF to a file
  fs.writeFileSync(`${data.Id}_Report.pdf`, pdfBytes);     
    
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename=${data.Id}_Report.pdf`);
    return res.send(pdfBytes);
  
}
   catch(err)
{
  console.error(err);
     res.status(500).send('Something went wrong filling the PDF');
}
});
app.listen(3000, () => {
  console.log('API listening at http://localhost:3000/fill-pdf');
});