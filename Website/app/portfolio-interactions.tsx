'use client'

import { ArrowRight, Braces, ScanText, ShieldCheck } from 'lucide-react'
import { useState } from 'react'

const pipeline = [
  {
    icon: ScanText,
    title: 'Extract the bill details',
    stage: 'Extract',
    description: 'Read the PDF text layer and fall back to local OCR for scanned bills',
  },
  {
    icon: Braces,
    title: 'Transliterate selected fields',
    stage: 'Transliterate',
    description: 'Apply reusable templates to convert the selected English text to Hindi on-device',
  },
  {
    icon: ShieldCheck,
    title: 'Preserve the original invoice',
    stage: 'Preserve',
    description: 'Keep the layout, formatting and numbers intact in the output PDF',
  },
]

const invoice = [
  { en: 'Air filter', hi: 'एयर फ़िल्टर', quantity: '12', price: '1,680' },
  { en: 'Drive belt', hi: 'ड्राइव बेल्ट', quantity: '06', price: '2,700' },
  { en: 'Oil seal', hi: 'ऑयल सील', quantity: '24', price: '1,200' },
]

export function DocumentDemo() {
  const [step, setStep] = useState(0)
  const translated = step > 0

  return (
    <section className="document-demo" aria-labelledby="document-demo-title">
      <div className="document-controls">
        <h4 id="document-demo-title">How BharatDocs works</h4>
        <ol className="workflow-steps" aria-label="PDF processing steps">
          {pipeline.map(({ title, description, icon: Icon }, index) => (
            <li key={title}>
              <button type="button" aria-pressed={step === index} onClick={() => setStep(index)}>
                <Icon size={19} strokeWidth={1.5} aria-hidden="true" />
                <span className="workflow-copy">
                  <strong>{title}</strong>
                  <span>{description}</span>
                </span>
                <ArrowRight
                  size={17}
                  strokeWidth={1.5}
                  className="workflow-arrow"
                  aria-hidden="true"
                />
              </button>
            </li>
          ))}
        </ol>
      </div>
      <figure className="invoice-figure">
        <figcaption>
          <span>Illustrative invoice</span>
          <span>Offline</span>
        </figcaption>
        <div className="invoice-paper" data-stage={step}>
          <div className="invoice-top">
            <span>Invoice 001</span>
            <span aria-live="polite">{translated ? 'Hindi · HI' : 'English · EN'}</span>
          </div>
          <strong className="invoice-title">Parts invoice</strong>
          <table className="invoice-table">
            <thead>
              <tr>
                <th scope="col">Description</th>
                <th scope="col">Qty</th>
                <th scope="col">Amount</th>
              </tr>
            </thead>
            <tbody>
              {invoice.map((row) => (
                <tr key={row.en}>
                  <td>
                    <span className="invoice-value">
                      <span className="invoice-en" aria-hidden={translated}>
                        {row.en}
                      </span>
                      <span className="invoice-hi" lang="hi" aria-hidden={!translated}>
                        {row.hi}
                      </span>
                    </span>
                  </td>
                  <td>{row.quantity}</td>
                  <td>₹{row.price}</td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr>
                <th scope="row" colSpan={2}>
                  Total
                </th>
                <td>₹5,580</td>
              </tr>
            </tfoot>
          </table>
        </div>
        <div className="invoice-stages" role="group" aria-label="Invoice processing stage">
          {pipeline.map(({ stage }, index) => (
            <button
              key={stage}
              type="button"
              aria-pressed={step === index}
              onClick={() => setStep(index)}
            >
              {stage}
            </button>
          ))}
        </div>
      </figure>
    </section>
  )
}
