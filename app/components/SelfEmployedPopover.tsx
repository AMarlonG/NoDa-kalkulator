'use client';

import { useRef } from 'react';
import { SelfEmployedRates } from '@/lib/selfEmployedRates';

interface SelfEmployedPopoverProps {
  id: string;
  rates: SelfEmployedRates | null;
  rateLabel?: string;
  rateNote?: string;
}

/**
 * Trigger button + modal with info for self-employed.
 * Uses <dialog> (Safari 15.4+, Chrome 37+, Firefox 98+) instead of the
 * Popover API, which older Safari/iPad and in-app browsers lack.
 */
export function SelfEmployedPopover({ id, rates, rateLabel = 'Timesats', rateNote }: SelfEmployedPopoverProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  const open = () => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (typeof dialog.showModal === 'function') {
      dialog.showModal();
    } else {
      dialog.setAttribute('open', '');
    }
    // Start at the top so the title is visible (focus lands on "Lukk")
    dialog.scrollTop = 0;
  };

  const close = () => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (typeof dialog.close === 'function') {
      dialog.close();
    } else {
      dialog.removeAttribute('open');
    }
  };

  return (
    <>
      <div className='popover-trigger-container'>
        <button
          type='button'
          className='btn btn-secondary'
          aria-haspopup='dialog'
          aria-controls={id}
          onClick={open}
        >
          Selvstendig næringsdrivende?
        </button>
      </div>

      <dialog
        id={id}
        ref={dialogRef}
        className='popover'
        aria-labelledby={`${id}-title`}
        onClick={(e) => {
          // Close when clicking the backdrop (outside the content)
          if (e.target === e.currentTarget) close();
        }}
      >
        <div className='popover-content'>
          <h3 id={`${id}-title`} className='popover-title'>
            Er dette et oppdrag eller en ansettelse?
          </h3>

          <p className='popover-text'>
            Jobb som danser, koreograf eller pedagog er i de fleste tilfeller å
            anse som et arbeidsforhold i følge Arbeidsmiljøloven §1.8.
          </p>

          <p className='popover-text'>
            Dersom arbeidet ikke treffer spesifiseringen i denne paragrafen kan du
            ta jobben som et oppdrag. Vi anbefaler da at du legger på 36,8% for å
            dekke dine kostnader med å drive eget firma og besørge egne sosiale
            kostnader.
          </p>

          {rates && (
            <>
              <h4 className='popover-subtitle'>
                Din {rateLabel.toLowerCase()} som selvstendig næringsdrivende{rateNote ? ` (${rateNote})` : ''}:
              </h4>
              <div className='popover-rate-breakdown'>
                <div className='rate-row'>
                  <span>{rateLabel} (grunnlag):</span>
                  <span>{rates.baseRate.toLocaleString('no-NO')} NOK</span>
                </div>
                <div className='rate-row'>
                  <span>+ 36,8% påslag:</span>
                  <span>{rates.markup.toLocaleString('no-NO')} NOK</span>
                </div>
                <div className='rate-row rate-total'>
                  <span>{rateLabel} med påslag:</span>
                  <span>{rates.totalRate.toLocaleString('no-NO')} NOK</span>
                </div>
              </div>
            </>
          )}

          <h4 className='popover-subtitle'>Påslaget dekker:</h4>
          <ul className='popover-list'>
            <li>15,8% - Arbeidsgiveravgift og tap av rettigheter</li>
            <li>12,0% - Feriepenger</li>
            <li>3,6% - Trygdeavgiftsforhøyelse</li>
            <li>0,4% - Frivillig yrkesskadeforsikring</li>
            <li>5,0% - Administrative kostnader</li>
          </ul>

          <button
            type='button'
            className='btn btn-primary popover-close'
            onClick={close}
          >
            Lukk
          </button>
        </div>
      </dialog>
    </>
  );
}
