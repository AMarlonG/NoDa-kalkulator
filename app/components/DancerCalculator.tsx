'use client';

import { useState, useEffect, useCallback, useMemo } from 'react';
import { dancersSalaryData } from '@/lib/dancersSalary';
import { calculateSelfEmployedRates, calculateSelfEmployedRatesFromHourly } from '@/lib/selfEmployedRates';
import { formatNumber, parseNorwegianNumber } from '@/lib/formatting';
import { DANCER_WORKING_DAYS_PER_YEAR } from '@/lib/constants';
import { SelfEmployedPopover } from './SelfEmployedPopover';

export function DancerCalculator() {
  const [seniority, setSeniority] = useState('');
  const [employmentType, setEmploymentType] = useState('');
  const [workDays, setWorkDays] = useState('');
  const [salary, setSalary] = useState<{
    annualSalary: string;
    dailyRate?: number;
    projectSalary?: number;
  } | null>(null);

  const resetForm = () => {
    setSeniority('');
    setEmploymentType('');
    setWorkDays('');
    setSalary(null);
  };

  // Calculate self-employed rates using shared utility
  const selfEmployedRates = useMemo(() => {
    if (!salary) return null;
    if (salary.dailyRate) return calculateSelfEmployedRatesFromHourly(salary.dailyRate);
    const annualSalary = parseNorwegianNumber(salary.annualSalary);
    return calculateSelfEmployedRates(annualSalary);
  }, [salary]);

  const calculateSalary = useCallback(() => {
    if (seniority && employmentType) {
      const selectedData = dancersSalaryData.find(
        (item) => item.Ansiennitet === seniority
      );
      if (selectedData) {
        if (employmentType === 'annual') {
          setSalary({
            annualSalary: selectedData['Årslønn fast ansettelse'],
          });
        } else if (employmentType === 'daily' && Number(workDays) > 0) {
          // Dagsats = årslønn (prosjekt) / 229 dager i et årsverk
          const annualSalary = parseNorwegianNumber(selectedData['Årslønn prosjekt']);
          const dailyRate = Math.round(annualSalary / DANCER_WORKING_DAYS_PER_YEAR);

          setSalary({
            annualSalary: selectedData['Årslønn prosjekt'],
            dailyRate,
            projectSalary: dailyRate * Number(workDays),
          });
        } else {
          setSalary(null);
        }
      }
    } else {
      setSalary(null);
    }
  }, [seniority, employmentType, workDays]);

  useEffect(() => {
    calculateSalary();
  }, [calculateSalary]);

  return (
    <form className='form calculator-content'>
      <p className='sr-only'>
        Du kan bruke tastaturet for å navigere i kalkulatoren. Bruk tab-tasten
        for å flytte mellom felt, og enter-tasten for å velge alternativer.
      </p>
      <div className='calculator-info'>
        <p>
          Dette er en kalkulator for deg som skal arbeide i prosjekt eller
          finne ut hva du/andre samarbeidspartnere skal ha betalt. Har du fått
          stilling ved et institusjonsteater, ta utgangspunkt i lønnstabellen
          her og forhold deg til årslønn.
        </p>
        <details>
          <summary>Se lønnstabell for dansere</summary>
          <div className='salary-table-wrapper'>
            <table className='salary-table'>
              <thead>
                <tr>
                  <th scope='col'>Ansiennitet</th>
                  <th scope='col'>Årslønn fast ansettelse</th>
                  <th scope='col'>Årslønn prosjekt</th>
                </tr>
              </thead>
              <tbody>
                {dancersSalaryData.map((item) => (
                  <tr key={item.Ansiennitet}>
                    <th scope='row'>{item.Ansiennitet}</th>
                    <td>{item['Årslønn fast ansettelse']}</td>
                    <td>{item['Årslønn prosjekt']}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </details>
        <p>
          <a
            href='https://norskedansekunstnere.no/lonn-og-arbeidsliv/teateroverkomsten-for-dansere'
            target='_blank'
            rel='noopener noreferrer'
          >
            Les hele avtalen for dansere ved institusjonsteatrene
          </a>
        </p>
      </div>
      <div className='card'>
        <div className='card-header'>
          <h2 className='card-title'>Danser lønnsberegning</h2>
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
              {dancersSalaryData.map((item) => (
                <option key={item.Ansiennitet} value={item.Ansiennitet}>
                  {item.Ansiennitet}
                </option>
              ))}
            </select>
          </div>

          <div className='input-group'>
            <label htmlFor='employmentType' className='label'>
              Arbeidstid (lønn og honorar)
            </label>
            <select
              id='employmentType'
              className='styled-select'
              value={employmentType}
              onChange={(e) => {
                setEmploymentType(e.target.value);
                setWorkDays('');
              }}
            >
              <option value=''>Velg arbeidstid</option>
              <option value='annual'>Årslønn</option>
              <option value='daily'>Dagsats</option>
            </select>
          </div>

          {employmentType === 'daily' && (
            <div className='input-group'>
              <label htmlFor='workDays' className='label'>
                Antall arbeidsdager
              </label>
              <input
                type='number'
                id='workDays'
                className='input'
                value={workDays}
                onChange={(e) => {
                  const value = e.target.value;
                  if (value === '' || /^[0-9\b]+$/.test(value)) {
                    setWorkDays(value);
                  }
                }}
                min='1'
                placeholder='Antall dager'
              />
            </div>
          )}

          <div className='card result-card'>
            <div className='card-header'>
              <h2 id='results-title' className='card-title'>
                Beregnet lønn
              </h2>
            </div>
            <div className='separator'></div>
            <div
              className='card-content result-grid'
              aria-labelledby='results-title'
              aria-live='polite'
            >
              {salary ? (
                <div>
                  {employmentType === 'annual' ? (
                    <section className='result-section'>
                      <h3 className='result-subtitle'>Årslønn:</h3>
                      <p className='total-salary-value'>
                        {formatNumber(parseNorwegianNumber(salary.annualSalary))} NOK
                      </p>
                    </section>
                  ) : employmentType === 'daily' && salary.dailyRate && salary.projectSalary ? (
                    <>
                      <section className='result-section'>
                        <h3 className='result-subtitle'>Dagsats:</h3>
                        <p className='result-value'>
                          {formatNumber(salary.dailyRate)} NOK
                        </p>
                        <p className='result-breakdown'>
                          Årslønn {formatNumber(parseNorwegianNumber(salary.annualSalary))} NOK / {DANCER_WORKING_DAYS_PER_YEAR} dager
                        </p>
                      </section>
                      <section className='result-section'>
                        <h3 className='result-subtitle'>Totalt for engasjementet:</h3>
                        <p className='total-salary-value'>
                          {formatNumber(salary.projectSalary)} NOK
                        </p>
                        <p className='result-breakdown'>
                          {formatNumber(salary.dailyRate)} NOK × {workDays} dager
                        </p>
                      </section>
                    </>
                  ) : (
                    <p className='result-explanation'>
                      Vennligst fyll ut alle feltene for å se beregnet lønn.
                    </p>
                  )}

                  <SelfEmployedPopover
                    id='selvstendig-info-dancer'
                    rates={selfEmployedRates}
                    rateLabel={salary.dailyRate ? 'Dagsats' : undefined}
                  />
                </div>
              ) : (
                <p className='result-explanation'>
                  Vennligst fyll ut alle feltene for å se beregnet lønn.
                </p>
              )}
            </div>
          </div>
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
