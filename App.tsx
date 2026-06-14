import React, { useState, useCallback } from 'react';
import { DataInputForm } from './DataInputForm';
import { BarcodePreview } from './BarcodePreview';
import { generateBarcodeImage } from './barcodeService';
import { FormDataType, AamvaData, Sex, USState, EyeColor, Truncation, ComplianceType } from './types';
import { DownloadIcon } from './Icons';
import { STATE_IIN_MAP } from './constants';

const INITIAL_FORM_DATA: FormDataType = {
  issuerIdNumber: STATE_IIN_MAP[USState.CA] || '',
  aamvaVersion: '08',
  jurisdictionVersion: '00',
  DCS: '',
  DAC: '',
  DAD: '',
  DBB: '',
  DBC: Sex.MALE,
  DAY: EyeColor.BRO,
  DAG: '',
  DAH: '',
  DAI: '',
  DAJ: USState.CA,
  DAK: '',
  DCG: 'USA',
  DAQ: '',
  DBD: '',
  DBA: '',
  DCA: '',
  DCB: '',
  DCD: '',
  DCF: '',
  heightFeet: '5',
  heightInches: '9',
  DAW: '150',
  DDE: Truncation.NONE,
  DDF: Truncation.NONE,
  DDG: Truncation.NONE,
  DDA: ComplianceType.F,
  DDB: '',
  DCK: '',
  DDK: '',
};

const App: React.FC = () => {
  const [formData, setFormData] = useState<FormDataType>(INITIAL_FORM_DATA);
  const [barcodeImageSrc, setBarcodeImageSrc] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);

  const handleGenerate = useCallback(() => {
    setIsGenerating(true);
    setError(null);
    setBarcodeImageSrc(null);

    try {
      const heightInches =
        (parseInt(formData.heightFeet || '0', 10) * 12) +
        parseInt(formData.heightInches || '0', 10);

      const aamvaData: AamvaData = {
        issuerIdNumber: formData.issuerIdNumber,
        aamvaVersion: formData.aamvaVersion,
        jurisdictionVersion: formData.jurisdictionVersion,
        DCS: formData.DCS,
        DAC: formData.DAC,
        DAD: formData.DAD,
        DBB: formData.DBB,
        DBC: formData.DBC,
        DAY: formData.DAY,
        DAG: formData.DAG,
        DAH: formData.DAH,
        DAI: formData.DAI,
        DAJ: formData.DAJ,
        DAK: formData.DAK,
        DCG: formData.DCG,
        DAQ: formData.DAQ,
        DBD: formData.DBD,
        DBA: formData.DBA,
        DCA: formData.DCA,
        DCB: formData.DCB,
        DCD: formData.DCD,
        DCF: formData.DCF,
        DAU: String(heightInches).padStart(3, '0'),
        DAW: formData.DAW,
        DDE: formData.DDE,
        DDF: formData.DDF,
        DDG: formData.DDG,
        DDA: formData.DDA,
        DDB: formData.DDB,
        DCK: formData.DCK,
        DDK: formData.DDK,
      };

      const imageSrc = generateBarcodeImage(aamvaData);
      setBarcodeImageSrc(imageSrc);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to generate barcode. Please check your inputs.');
    } finally {
      setIsGenerating(false);
    }
  }, [formData]);

  const handleDownload = useCallback(() => {
    if (!barcodeImageSrc) return;
    const link = document.createElement('a');
    link.href = barcodeImageSrc;
    link.download = `aamva_pdf417_${formData.DAQ || 'barcode'}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }, [barcodeImageSrc, formData.DAQ]);

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 p-4 md:p-8">
      <div className="max-w-4xl mx-auto">
        <header className="mb-8 text-center">
          <h1 className="text-3xl font-bold text-sky-400">AAMVA PDF417 Barcode Generator</h1>
          <p className="text-slate-400 mt-2">
            Generate AAMVA-compliant PDF417 barcodes for U.S. driver&apos;s licenses and IDs
          </p>
        </header>

        <div className="space-y-8">
          <DataInputForm
            formData={formData}
            setFormData={setFormData}
            onSubmit={handleGenerate}
            isGenerating={isGenerating}
          />

          <section className="p-4 bg-slate-800/50 rounded-lg border border-slate-700/50">
            <h2 className="text-xl font-semibold text-sky-400 mb-4 pb-2 border-b border-slate-700">
              Generated Barcode
            </h2>
            <BarcodePreview
              barcodeImageSrc={barcodeImageSrc}
              error={error}
              isLoading={isGenerating}
            />
            {barcodeImageSrc && (
              <div className="mt-4 flex justify-center">
                <button
                  onClick={handleDownload}
                  className="flex items-center px-4 py-2 bg-green-600 hover:bg-green-700 text-white font-medium rounded-lg transition-colors duration-150 focus:outline-none focus:ring-2 focus:ring-green-400"
                >
                  <DownloadIcon className="w-5 h-5 mr-2" />
                  Download Barcode
                </button>
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
};

export default App;
