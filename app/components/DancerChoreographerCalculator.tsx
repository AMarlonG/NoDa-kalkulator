'use client';

import { useState, useEffect } from 'react';
import { dancersSalaryData } from '@/lib/dancersSalary';
import { choreographyProjectSalaryData } from '@/lib/choreographyProjectSalary';
import { formatNumber, parseNorwegianNumber } from '@/lib/formatting';
import { WEEKS_PER_YEAR, WORKING_DAYS_PER_YEAR } from '@/lib/constants';

function isPositiveNumber(value: number): boolean {
  return Number.isFinite(value) && value > 0;
}

function isPositiveHalfStep(value: number): boolean {
  return isPositiveNumber(value) && Number.isInteger(value * 2);
}

function isPositiveInteger(value: number): boolean {
  return isPositiveNumber(value) && Number.isInteger(value);
}

interface SalaryBreakdown {
  // Base rates
  dancerWeeklyRate: number;
  dancerDailyRate: number;
  choreographerWeeklyRate: number;
  choreographerMinuteRate: number;

  // Verkssats (one-time, always 100%)
  verkssats: number;

  // Production period breakdown
  productionPeriod: {
    dancerSalary: number;
    dancerPercent: number;
    choreographerSalary: number;
    choreographerPercent: number;
    periodTotal: number;
  };

  // Performance period breakdown
  performancePeriod: {
    dancerSalary: number;
    dancerPercent: number;
    periodTotal: number;
  };

  // Totals
  totalDancerSalary: number;
  totalChoreographerSalary: number;
  grandTotal: number;
}

export function DancerChoreographerCalculator() {
  const [primaryRole, setPrimaryRole] = useState<
    'dancer' | 'choreographer' | ''
  >('');
  const [dancerSeniority, setDancerSeniority] = useState('');
  const [choreographerSeniority, setChoreographerSeniority] = useState('');
  const [productionLengthMinutes, setProductionLengthMinutes] = useState<string>('');
  const [rehearsalWeeks, setRehearsalWeeks] = useState<string>('');
  const [performanceDays, setPerformanceDays] = useState<string>('');
  const [salary, setSalary] = useState<SalaryBreakdown | null>(null);

  const resetForm = () => {
    setPrimaryRole('');
    setDancerSeniority('');
    setChoreographerSeniority('');
    setProductionLengthMinutes('');
    setRehearsalWeeks('');
    setPerformanceDays('');
    setSalary(null);
  };

  const resetInputs = () => {
    setDancerSeniority('');
    setChoreographerSeniority('');
    setProductionLengthMinutes('');
    setRehearsalWeeks('');
    setPerformanceDays('');
    setSalary(null);
  };

  useEffect(() => {
    // Check if all required fields are filled
    if (
      !primaryRole ||
      !dancerSeniority ||
      !choreographerSeniority ||
      !productionLengthMinutes ||
      !rehearsalWeeks ||
      !performanceDays
    ) {
      setSalary(null);
      return;
    }

    const dancerData = dancersSalaryData.find(
      (item) => item.Ansiennitet === dancerSeniority
    );
    const choreographerData = choreographyProjectSalaryData.find(
      (item) => item.Ansiennitet === Number(choreographerSeniority)
    );

    const productionLength = Number(productionLengthMinutes);
    const prodWeeks = Number(rehearsalWeeks);
    const perfDays = Number(performanceDays);

    if (
      !isPositiveNumber(productionLength) ||
      !isPositiveHalfStep(prodWeeks) ||
      !isPositiveInteger(perfDays)
    ) {
      setSalary(null);
      return;
    }

    if (!dancerData || !choreographerData) {
      setSalary(null);
      return;
    }

    // Base rates
    const dancerYearlySalary = parseNorwegianNumber(
      dancerData['Årslønn prosjekt']
    );
    const dancerWeeklyRate = dancerYearlySalary / WEEKS_PER_YEAR;
    const dancerDailyRate = dancerYearlySalary / WORKING_DAYS_PER_YEAR;
    const choreographerMonthlyRate = parseNorwegianNumber(
      choreographerData['Innstudering månedssats']
    );
    const choreographerWeeklyRate =
      (choreographerMonthlyRate * 12) / WEEKS_PER_YEAR;
    const choreographerMinuteRate = parseNorwegianNumber(
      choreographerData['Minuttsats koreografi']
    );

    // Verkssats (always 100%, one-time fee)
    const verkssats = choreographerMinuteRate * productionLength;

    let prodDancer: number;
    let prodChoreographer: number;
    let prodDancerPercent: number;
    let prodChoreographerPercent: number;
    let perfDancer: number;
    let perfDancerPercent: number;

    if (primaryRole === 'dancer') {
      // Production: 100% dancer + 50% choreographer weekly
      prodDancer = dancerWeeklyRate * prodWeeks * 1.0;
      prodDancerPercent = 100;
      prodChoreographer = choreographerWeeklyRate * prodWeeks * 0.5;
      prodChoreographerPercent = 50;

      // Performance: 100% dancer + 0% choreographer
      perfDancer = dancerDailyRate * perfDays * 1.0;
      perfDancerPercent = 100;
    } else {
      // Production: 100% choreographer weekly + 50% dancer
      prodChoreographer = choreographerWeeklyRate * prodWeeks * 1.0;
      prodChoreographerPercent = 100;
      prodDancer = dancerWeeklyRate * prodWeeks * 0.5;
      prodDancerPercent = 50;

      // Performance: 0% choreographer + 100% dancer
      perfDancer = dancerDailyRate * perfDays * 1.0;
      perfDancerPercent = 100;
    }

    // Totals
    const totalDancerSalary = prodDancer + perfDancer;
    const totalChoreographerSalary = verkssats + prodChoreographer;
    const grandTotal = totalDancerSalary + totalChoreographerSalary;

    setSalary({
      dancerWeeklyRate,
      dancerDailyRate,
      choreographerWeeklyRate,
      choreographerMinuteRate,
      verkssats,
      productionPeriod: {
        dancerSalary: prodDancer,
        dancerPercent: prodDancerPercent,
        choreographerSalary: prodChoreographer,
        choreographerPercent: prodChoreographerPercent,
        periodTotal: prodDancer + prodChoreographer,
      },
      performancePeriod: {
        dancerSalary: perfDancer,
        dancerPercent: perfDancerPercent,
        periodTotal: perfDancer,
      },
      totalDancerSalary,
      totalChoreographerSalary,
      grandTotal,
    });
  }, [
    primaryRole,
    dancerSeniority,
    choreographerSeniority,
    productionLengthMinutes,
    rehearsalWeeks,
    performanceDays,
  ]);

  return (
    <form className='form calculator-content'>
      {/* Primary Role Selection */}
      <div className='card'>
        <div className='card-header'>
          <h2 className='card-title'>Velg primær rolle</h2>
        </div>
        <div className='card-content'>
          <div className='input-group'>
            <label htmlFor='primaryRole' className='label'>
              Hva er din primære rolle?
            </label>
            <select
              id='primaryRole'
              className='styled-select'
              value={primaryRole}
              onChange={(e) => {
                setPrimaryRole(e.target.value as 'dancer' | 'choreographer');
                resetInputs();
              }}
            >
              <option value=''>Velg primær rolle</option>
              <option value='dancer'>Danser</option>
              <option value='choreographer'>Koreograf</option>
            </select>
            {primaryRole && (
              <p className='result-explanation'>
                {primaryRole === 'dancer' ? (
                  <>Innstuderingsperiode: 100% danserlønn + 50% koreograflønn.<br />Forestillingsperiode: 100% danserlønn.</>
                ) : (
                  <>Innstuderingsperiode: 100% koreograflønn + 50% danserlønn.<br />Forestillingsperiode: 100% danserlønn.</>
                )}
              </p>
            )}
          </div>
        </div>
      </div>

      {primaryRole && (
        <>
          {/* Seniority Selection */}
          <div className='card'>
            <div className='card-header'>
              <h2 className='card-title'>Ansiennitet</h2>
            </div>
            <div className='card-content'>
              <div className='input-group'>
                <label htmlFor='dancerSeniority' className='label'>
                  Danser ansiennitet
                </label>
                <select
                  id='dancerSeniority'
                  className='styled-select'
                  value={dancerSeniority}
                  onChange={(e) => setDancerSeniority(e.target.value)}
                >
                  <option value=''>Velg ansiennitet som danser</option>
                  {dancersSalaryData.map((item) => (
                    <option key={item.Ansiennitet} value={item.Ansiennitet}>
                      {item.Ansiennitet}
                    </option>
                  ))}
                </select>
              </div>

              <div className='input-group'>
                <label htmlFor='choreographerSeniority' className='label'>
                  Koreograf ansiennitet
                </label>
                <select
                  id='choreographerSeniority'
                  className='styled-select'
                  value={choreographerSeniority}
                  onChange={(e) => setChoreographerSeniority(e.target.value)}
                >
                  <option value=''>Velg ansiennitet som koreograf</option>
                  {choreographyProjectSalaryData.map((item) => (
                    <option key={item.Ansiennitet} value={item.Ansiennitet}>
                      {item.Ansiennitet}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Period Inputs */}
          <div className='card'>
            <div className='card-header'>
              <h2 className='card-title'>Produksjonsdetaljer</h2>
            </div>
            <div className='card-content'>
              <div className='input-group'>
                <label htmlFor='productionLengthMinutes' className='label'>
                  Lengde på verk (minutter)
                </label>
                <input
                  type='number'
                  id='productionLengthMinutes'
                  className='input'
                  value={productionLengthMinutes}
                  onChange={(e) => setProductionLengthMinutes(e.target.value)}
                  min='1'
                  placeholder='Antall minutter'
                />
                <p className='result-explanation'>
                  Brukes til å beregne verkssats (alltid 100%)
                </p>
              </div>

              <div className='input-group'>
                <label htmlFor='rehearsalWeeks' className='label'>
                  Innstuderingsperiode (uker)
                </label>
                <input
                  type='number'
                  id='rehearsalWeeks'
                  className='input'
                  value={rehearsalWeeks}
                  onChange={(e) => setRehearsalWeeks(e.target.value)}
                  min='0.5'
                  step='0.5'
                  placeholder='F.eks.: 6 eller 6.5 uker'
                />
                <p className='result-explanation'>
                  Perioden hvor koreografi utvikles og øves inn (betalt som danser og koreograf). Hele eller halve uker.
                </p>
              </div>

              <div className='input-group'>
                <label htmlFor='performanceDays' className='label'>
                  Forestillingsperiode (dager)
                </label>
                <input
                  type='number'
                  id='performanceDays'
                  className='input'
                  value={performanceDays}
                  onChange={(e) => setPerformanceDays(e.target.value)}
                  min='1'
                  step='1'
                  placeholder='Antall forestillingsdager'
                />
                <p className='result-explanation'>
                  Antall arbeidsdager i forestillingsperioden (kun betalt som danser)
                </p>
              </div>
            </div>
          </div>
        </>
      )}

      {/* Results */}
      <div className='card result-card'>
        <div className='card-header'>
          <h2 className='card-title'>Beregnet lønn</h2>
        </div>
        <div className='separator'></div>
        <div className='card-content result-grid'>
          {salary ? (
            <>
              {/* Verkssats Section */}
              <section className='result-section'>
                <h3 className='result-subtitle'>Verkssats:</h3>
                <p className='result-value'>{formatNumber(salary.verkssats)} NOK</p>
                <p className='result-breakdown'>
                  {formatNumber(salary.choreographerMinuteRate)} NOK/min × {productionLengthMinutes} min
                  <br />Engangsbetaling for koreografisk verk
                </p>
              </section>

              {/* Production Period Section */}
              <section className='result-section'>
                <h3 className='result-subtitle'>Innstuderingsperiode ({rehearsalWeeks} uker):</h3>
                <p className='result-value'>{formatNumber(salary.productionPeriod.periodTotal)} NOK</p>
                <p className='result-breakdown'>
                  Danser ({salary.productionPeriod.dancerPercent}%): {formatNumber(salary.dancerWeeklyRate)} NOK/uke × {rehearsalWeeks} uker = {formatNumber(salary.productionPeriod.dancerSalary)} NOK
                  <br />Koreograf ({salary.productionPeriod.choreographerPercent}%): {formatNumber(salary.choreographerWeeklyRate)} NOK/uke × {rehearsalWeeks} uker = {formatNumber(salary.productionPeriod.choreographerSalary)} NOK
                </p>
              </section>

              {/* Performance Period Section */}
              <section className='result-section'>
                <h3 className='result-subtitle'>Forestillingsperiode ({performanceDays} dager):</h3>
                <p className='result-value'>{formatNumber(salary.performancePeriod.periodTotal)} NOK</p>
                <p className='result-breakdown'>
                  Danser ({salary.performancePeriod.dancerPercent}%): {formatNumber(salary.dancerDailyRate)} NOK/dag × {performanceDays} dager = {formatNumber(salary.performancePeriod.dancerSalary)} NOK
                  <br />Koreograf: Ikke aktiv i denne perioden
                </p>
              </section>

              {/* Totals Section */}
              <section className='result-section'>
                <h3 className='result-subtitle'>Totalt:</h3>
                <p className='total-salary-value'>{formatNumber(salary.grandTotal)} NOK</p>
                <p className='result-breakdown'>
                  Verkssats: {formatNumber(salary.verkssats)} NOK
                  <br />Danser: {formatNumber(salary.totalDancerSalary)} NOK
                  <br />Koreograf (innstudering): {formatNumber(salary.productionPeriod.choreographerSalary)} NOK
                </p>
              </section>

              {/* Royalties Section */}
              <section className='result-section'>
                <h3 className='result-subtitle'>Husk royalties!</h3>
                <p className='result-explanation'>
                  I tillegg skal du, som koreograf, ha 6% av billettinntektene utbetalt som royalties.
                </p>
              </section>

              <div className='separator'></div>
            </>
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
