'use client';

import { useState, useEffect, useMemo } from 'react';
import { choreographyProjectSalaryData } from '@/lib/choreographyProjectSalary';
import { choreographyTheaterMusicalSalaryData } from '@/lib/choreographyTheaterMusicalSalary';
import { calculateSelfEmployedRates, calculateSelfEmployedRatesFromHourly } from '@/lib/selfEmployedRates';
import { formatNumber, parseNorwegianNumber } from '@/lib/formatting';
import { WEEKS_PER_YEAR } from '@/lib/constants';
import { SelfEmployedPopover } from './SelfEmployedPopover';

export function ChoreographerCalculator() {
  const [seniority, setSeniority] = useState('');
  const [workType, setWorkType] = useState<'project' | 'theater' | ''>('');
  const [productionLength, setProductionLength] = useState('');
  const [rehearsalWeeks, setRehearsalWeeks] = useState('');
  const [salary, setSalary] = useState<{
    minuteRate?: string;
    weeklyRate?: string;
    annualSalary?: string;
    productionSalary?: string;
    rehearsalSalary?: string;
    totalSalary?: string;
    normalhonorar?: number;
  } | null>(null);

  const resetForm = () => {
    setSeniority('');
    setWorkType('');
    setProductionLength('');
    setRehearsalWeeks('');
    setSalary(null);
  };

  // Calculate self-employed rates using shared utility
  const selfEmployedRates = useMemo(() => {
    if (!seniority) return null;

    let estimatedAnnualSalary: number | null = null;

    if (workType === 'project') {
      const selectedData = choreographyProjectSalaryData.find(
        (item) => item.Ansiennitet === Number(seniority)
      );
      if (selectedData) {
        const monthlyRate = parseNorwegianNumber(
          selectedData['Innstudering månedssats']
        );
        estimatedAnnualSalary = monthlyRate * 12;
      }
    } else if (workType === 'theater' && salary?.normalhonorar) {
      return calculateSelfEmployedRatesFromHourly(salary.normalhonorar);
    }

    if (estimatedAnnualSalary === null) return null;
    return calculateSelfEmployedRates(estimatedAnnualSalary);
  }, [seniority, workType, salary?.normalhonorar]);

  const hasCalculatedResult =
    (workType === 'project' && Boolean(salary?.totalSalary)) ||
    (workType === 'theater' && salary?.normalhonorar != null);

  useEffect(() => {
    if (seniority && workType) {
      if (workType === 'project') {
        const selectedData = choreographyProjectSalaryData.find(
          (item) => item.Ansiennitet === Number(seniority)
        );
        const weeks = Number(rehearsalWeeks);
        if (
          selectedData &&
          productionLength &&
          rehearsalWeeks &&
          weeks > 0 &&
          Number.isInteger(weeks * 2)
        ) {
          const minuteRate = parseNorwegianNumber(
            selectedData['Minuttsats koreografi']
          );
          const monthlyRate = parseNorwegianNumber(
            selectedData['Innstudering månedssats']
          );
          const weeklyRate = (monthlyRate * 12) / WEEKS_PER_YEAR;
          const productionSalary = minuteRate * Number(productionLength);
          const rehearsalSalary = weeklyRate * weeks;
          const totalSalary = productionSalary + rehearsalSalary;

          setSalary({
            minuteRate: selectedData['Minuttsats koreografi'],
            weeklyRate: formatNumber(weeklyRate),
            productionSalary: formatNumber(productionSalary),
            rehearsalSalary: formatNumber(rehearsalSalary),
            totalSalary: formatNumber(totalSalary),
          });
        } else {
          setSalary(null);
        }
      } else if (workType === 'theater') {
        // Normalproduksjon (teater/musikal): fast lønn per produksjon,
        // 48 prøvedager over 9 uker (Koreografavtalen pkt. 7.2). Ikke dagberegning.
        const selectedData = choreographyTheaterMusicalSalaryData.find(
          (item) => item.Ansiennitet === Number(seniority)
        );
        setSalary(
          selectedData
            ? { normalhonorar: parseNorwegianNumber(selectedData.Lønn) }
            : null
        );
      } else {
        setSalary(null);
      }
    } else {
      setSalary(null);
    }
  }, [seniority, workType, productionLength, rehearsalWeeks]);

  return (
    <form className='form calculator-content'>
      <div className='calculator-info'>
        <p>
          Dette er for deg som skal finne ut hva du skal ha betalt for arbeid
          som koreograf og skapelse av nye verk (verkssats). Ser du etter
          visningshonorar per forestilling,{' '}
          <a href='https://norskedansekunstnere.no/lonn-og-arbeidsliv/for-koreografer' target='_blank' rel='noopener noreferrer'>
            sjekk ut vår nye veiledende sats
          </a>
          .
        </p>
        <ul>
          <li>
            Verkssatsen gjelder bare for skapelsen av verket og skal ikke
            betales ut ved gjenopptakelse.
          </li>
          <li>
            Obs! Ved hver fremvisning skal det betales ut et
            fremvisningsvederlag.{' '}
            <a href='https://norskedansekunstnere.no/lonn-og-arbeidsliv/for-koreografer' target='_blank' rel='noopener noreferrer'>
              Se satser på NoDas sider
            </a>
            .
          </li>
          <li>
            Ved flere koreografer skal verkssatsen deles prosentvis basert på
            avtalt eierskap til verket. Avklar alltid dette i kontrakten.
          </li>
          <li>
            Musikal og fullproduksjon (normalproduksjon) beregnes ikke i dager,
            men har en fast lønn per produksjon. Se alle satser på{' '}
            <a href='https://norskedansekunstnere.no/lonn-og-arbeidsliv/for-koreografer' target='_blank' rel='noopener noreferrer'>
              våre hjemmesider
            </a>
            .
          </li>
        </ul>
        <p>
          Er du usikker? Kontakt oss på{' '}
          <a href='mailto:kontakt@norskedansekunstnere.no'>
            kontakt@norskedansekunstnere.no
          </a>
          .
        </p>
      </div>
      <div className='card'>
        <div className='card-header'>
          <h2 className='card-title'>Koreograf lønnsberegning</h2>
        </div>
        <div className='card-content'>
          <div className='input-group'>
            <label htmlFor='seniority' className='label'>
              Ansiennitet
            </label>
            <select
              id='seniority'
              className='styled-select'
              value={seniority}
              onChange={(e) => setSeniority(e.target.value)}
            >
              <option value=''>Velg ansiennitet</option>
              {choreographyProjectSalaryData.map((item) => (
                <option
                  key={item.Ansiennitet}
                  value={item.Ansiennitet.toString()}
                >
                  {item.Ansiennitet}
                </option>
              ))}
            </select>
          </div>

          <div className='input-group'>
            <label htmlFor='workType' className='label'>
              Arbeidstype
            </label>
            <p className='input-helper-text'>
              Velg det som passer best for oppdraget ditt.
            </p>
            <select
              id='workType'
              className='styled-select'
              value={workType}
              onChange={(e) => {
                setWorkType(e.target.value as 'project' | 'theater');
                setProductionLength('');
                setRehearsalWeeks('');
              }}
            >
              <option value=''>Velg arbeidstype</option>
              <option value='project'>Produksjon for dansekompani</option>
              <option value='theater'>Normalproduksjon for teater eller musikal</option>
            </select>
          </div>


          {workType === 'project' && (
            <>
              <div className='input-group'>
                <label htmlFor='productionLength' className='label'>
                  Lengde på verk (minutter)
                </label>
                <input
                  type='number'
                  id='productionLength'
                  className='input'
                  value={productionLength}
                  onChange={(e) => {
                    const value = e.target.value;
                    if (value === '' || /^[0-9\b]+$/.test(value)) {
                      setProductionLength(value);
                    }
                  }}
                  min='1'
                  placeholder='Antall minutter'
                />
              </div>
              <div className='input-group'>
                <label htmlFor='rehearsalWeeks' className='label'>
                  Innstudering (uker)
                </label>
                <input
                  type='number'
                  id='rehearsalWeeks'
                  className='input'
                  value={rehearsalWeeks}
                  onChange={(e) => {
                    const value = e.target.value;
                    if (value === '' || /^\d*\.?\d*$/.test(value)) {
                      setRehearsalWeeks(value);
                    }
                  }}
                  min='0.5'
                  step='0.5'
                  placeholder='Antall uker, f.eks. 6 eller 6.5'
                />
                <p className='input-helper-text'>
                  Hele eller halve uker.
                </p>
              </div>
            </>
          )}
        </div>
      </div>

      <div className='card result-card'>
        <div className='card-header'>
          <h2 className='card-title'>Beregnet lønn</h2>
        </div>
        <div className='separator'></div>
        <div className='card-content result-grid'>
          {salary ? (
            <div>
              {workType === 'project' ? (
                <>
                  {salary.totalSalary ? (
                    <>
                      <section className='result-section'>
                        <h3 className='result-subtitle'>Verkssats:</h3>
                        <p className='result-value'>
                          {salary.productionSalary} NOK
                        </p>
                        <p className='result-breakdown'>
                          {salary.minuteRate} NOK/min × {productionLength} min
                        </p>
                      </section>
                      <section className='result-section'>
                        <h3 className='result-subtitle'>Lønn for innstudering:</h3>
                        <p className='result-value'>
                          {salary.rehearsalSalary} NOK
                        </p>
                        <p className='result-breakdown'>
                          {salary.weeklyRate} NOK/uke × {rehearsalWeeks} uker
                        </p>
                      </section>
                      <section className='result-section'>
                        <h3 className='result-subtitle'>Total lønn for produksjonen:</h3>
                        <p className='total-salary-value'>
                          {salary.totalSalary} NOK
                        </p>
                        <p className='result-breakdown'>
                          Verkssats + innstudering
                        </p>
                      </section>
                      <section className='result-section'>
                        <h3 className='result-subtitle'>Husk royalties!</h3>
                        <p className='result-explanation'>
                          I tillegg skal du, som koreograf, ha 6% av billettinntektene utbetalt som royalties.
                        </p>
                      </section>
                    </>
                  ) : (
                    <p className='result-explanation'>
                      Vennligst fyll ut produksjonslengde og
                      innstuderingsuker for å se beregnet lønn.
                    </p>
                  )}
                </>
              ) : workType === 'theater' && salary.normalhonorar != null ? (
                <section className='result-section'>
                  <h3 className='result-subtitle'>Lønn for normalproduksjon:</h3>
                  <p className='total-salary-value'>
                    {formatNumber(salary.normalhonorar)} NOK
                  </p>
                  <p className='result-breakdown'>
                    Fast lønn per produksjon. En normalproduksjon har prøvetid
                    på 48 dager i løpet av 9 uker (Koreografavtalen pkt. 7.2).
                  </p>
                </section>
              ) : (
                <p className='result-explanation'>
                  Vennligst fyll ut alle feltene for å se beregnet lønn.
                </p>
              )}

              {hasCalculatedResult && (
                <section className='result-section'>
                  <h3 className='result-subtitle'>Om satsene</h3>
                  <p className='result-explanation'>
                    Dette er det du skal ha i henhold til koreografavtalen.
                    Satsene er bindende for teatre som er motpart i avtalen med
                    oss. For arbeidsplasser som ikke er bundet av en
                    tariffavtale med oss, er dette en veiledende sats som vi
                    anbefaler at man strekker seg etter.
                  </p>
                  <p className='result-breakdown'>
                    <a
                      href='https://norskedansekunstnere.no/lonn-og-arbeidsliv/for-koreografer'
                      target='_blank'
                      rel='noopener noreferrer'
                    >
                      Les mer om koreografavtalen her.
                    </a>
                  </p>
                </section>
              )}

              <SelfEmployedPopover
                id='selvstendig-info-choreographer'
                rates={selfEmployedRates}
                rateLabel={workType === 'theater' ? 'Lønn for normalproduksjon' : undefined}
              />
            </div>
          ) : (
            <p className='result-explanation'>
              Vennligst fyll ut alle feltene for å se beregnet lønn.
            </p>
          )}
        </div>
      </div>
      <div className='clear-button-container'>
        <button
          type='button'
          onClick={resetForm}
          className='btn btn-primary'
          aria-label='Nullstill alle verdier'
        >
          Nullstill kalkulator
        </button>
      </div>
    </form>
  );
}
