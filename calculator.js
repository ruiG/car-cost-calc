/**
 * Car Ownership Cost Calculator - Pure calculation functions
 * 
 * All functions here are deterministic and have no DOM side effects.
 * They handle financial modeling: depreciation, loan amortization, lease payments,
 * and total cost of ownership calculations.
 */

/**
 * Create a new car object with default values
 * @param {number} nextId - Unique identifier for this car
 * @param {string} color - Hex color assigned to this vehicle
 * @returns {Object} Car object with all default properties
 */
function createNewCar(nextId, color) {
  return {
    id: nextId,
    name: '',
    price: 30000,
    type: 'loan', // 'cash', 'loan', or 'lease'
    
    // Annual running costs
    insurance: 1200,
    fuel: 2400,
    maintenance: 800,
    
    // Depreciation (for cash/loan only)
    depModel: 'declining', // 'declining' or 'straight'
    depRate: 15, // percentage per year
    
    // Loan-specific
    downPayment: 3000,
    loanRate: 5.9, // APR percentage
    loanTerm: 60, // months
    
    // Lease-specific
    leasePayment: 350, // monthly payment
    leaseTerm: 36, // months
    leaseDown: 2000, // drive-off/money down
    acqFee: 895, // acquisition fee
    dispFee: 350, // disposition end fee
    
    color: color
  };
}

/**
 * Calculate depreciation value at a given year
 * Supports two models: declining balance or straight-line
 * 
 * @param {number} price - Initial purchase price
 * @param {string} model - 'declining' (exponential) or 'straight' (linear)
 * @param {number} rate - Annual depreciation rate (%)
 * @param {number} year - Year to calculate value at (0 = new, 1 = after 1 year, etc.)
 * @returns {number} Remaining vehicle value
 */
function calculateDepreciationValue(price, model, rate, year) {
  if (model === 'declining') {
    // Declining balance: V(t) = P * (1 - r/100)^t
    return price * Math.pow(1 - rate / 100, year);
  } else {
    // Straight-line: V(t) = max(0, P * (1 - r/100 * t))
    return Math.max(0, price * (1 - (rate / 100) * year));
  }
}

/**
 * Calculate monthly loan payment using amortization formula
 * 
 * Formula: M = P * [r(1+r)^n] / [(1+r)^n - 1]
 * where r = monthly rate, n = total months, P = principal
 * 
 * @param {number} principal - Loan amount (price - down payment)
 * @param {number} apr - Annual percentage rate (%)
 * @param {number} months - Total loan term (months)
 * @returns {number} Monthly payment amount
 */
function calculateMonthlyPayment(principal, apr, months) {
  if (apr <= 0) {
    // No interest: simple division
    return principal / months;
  }
  
  const monthlyRate = apr / 100 / 12;
  const numerator = monthlyRate * Math.pow(1 + monthlyRate, months);
  const denominator = Math.pow(1 + monthlyRate, months) - 1;
  return (principal * numerator) / denominator;
}

/**
 * Calculate year-by-year cost breakdown for a vehicle
 * 
 * Returns array of year objects, each containing:
 * - year: year number (1-indexed)
 * - payment: payment amount that year (loan/lease principal + interest)
 * - interest: interest paid that year (loan only)
 * - principal: principal reduction that year (loan only)
 * - running: insurance + fuel + maintenance for the year
 * - insurance, fuel, maintenance: individual running costs
 * - vehicleValue: residual value at end of year (cash/loan only)
 * - depLoss: depreciation loss during the year (cash/loan only)
 * - dispFee: disposition fee if lease ends this year
 * 
 * @param {Object} car - Car object with all properties
 * @param {number} numberOfYears - Number of years to project
 * @returns {Array<Object>} Array of year breakdown objects
 */
function calculateYearlyBreakdown(car, numberOfYears) {
  return Array.from({ length: numberOfYears }, (_, yearIndex) => {
    const yearNumber = yearIndex + 1;
    const yearRow = {
      year: yearNumber,
      insurance: car.insurance,
      fuel: car.fuel,
      maintenance: car.maintenance
    };
    
    yearRow.running = car.insurance + car.fuel + car.maintenance;
    
    // Payment calculation differs by type
    if (car.type === 'cash') {
      yearRow.payment = 0;
      yearRow.interest = 0;
      yearRow.principal = 0;
    } else if (car.type === 'loan') {
      // Calculate loan details
      const loanAmount = Math.max(0, car.price - car.downPayment);
      const monthlyPaymentAmount = calculateMonthlyPayment(
        loanAmount,
        car.loanRate,
        car.loanTerm
      );
      const monthlyRate = car.loanRate / 100 / 12;
      
      // Track remaining balance up to this year
      let remainingBalance = loanAmount;
      for (let month = 0; month < (yearNumber - 1) * 12 && month < car.loanTerm; month++) {
        const interestPayment = remainingBalance * monthlyRate;
        remainingBalance = Math.max(0, remainingBalance - (monthlyPaymentAmount - interestPayment));
      }
      
      // Calculate this year's values
      let yearlyInterest = 0;
      let yearlyPrincipal = 0;
      let yearlyPayment = 0;
      const monthsInYear = Math.min(12, Math.max(0, car.loanTerm - (yearNumber - 1) * 12));
      
      for (let month = 0; month < monthsInYear; month++) {
        const interestPayment = remainingBalance * monthlyRate;
        yearlyInterest += interestPayment;
        yearlyPrincipal += monthlyPaymentAmount - interestPayment;
        yearlyPayment += monthlyPaymentAmount;
        remainingBalance = Math.max(0, remainingBalance - (monthlyPaymentAmount - interestPayment));
      }
      
      yearRow.payment = yearlyPayment;
      yearRow.interest = yearlyInterest;
      yearRow.principal = yearlyPrincipal;
    } else {
      // Lease: simple monthly * months in year
      const monthsInYear = Math.min(12, Math.max(0, car.leaseTerm - (yearNumber - 1) * 12));
      yearRow.payment = car.leasePayment * monthsInYear;
      yearRow.interest = 0;
      yearRow.principal = 0;
    }
    
    // Depreciation and residual value (not applicable for leases)
    if (car.type !== 'lease') {
      const valueStartOfYear = calculateDepreciationValue(
        car.price,
        car.depModel,
        car.depRate,
        yearNumber - 1
      );
      const valueEndOfYear = calculateDepreciationValue(
        car.price,
        car.depModel,
        car.depRate,
        yearNumber
      );
      yearRow.depLoss = valueStartOfYear - valueEndOfYear;
      yearRow.vehicleValue = valueEndOfYear;
    } else {
      yearRow.depLoss = 0;
      yearRow.vehicleValue = 0;
    }
    
    // Disposition fee (lease only, at end of lease term)
    const leaseYears = Math.ceil(car.leaseTerm / 12);
    yearRow.dispFee = car.type === 'lease' && leaseYears === yearNumber ? car.dispFee : 0;
    
    return yearRow;
  });
}

/**
 * Calculate total cost of ownership for a vehicle over specified years
 * 
 * This is the primary financial metric, summing all costs and subtracting residual value.
 * 
 * @param {Object} car - Car object with all properties
 * @param {number} numberOfYears - Number of years to analyze
 * @returns {Object} Object containing:
 *   - upfront: Initial out-of-pocket (purchase price, down payment, or lease down + acq fee)
 *   - tp: Total payments over the period (loans: principal + interest, lease: payments)
 *   - tr: Total running costs (insurance + fuel + maintenance)
 *   - ti: Total interest paid (loan only)
 *   - fv: Final residual value (cash/loan only, 0 for lease)
 *   - di: Disposition fee (lease only)
 *   - net: Net cost = upfront + tp + tr + di - fv
 *   - mo: Monthly average cost = net / (years * 12)
 *   - yr: Array of yearly breakdown objects from calculateYearlyBreakdown
 */
function calculateTotalCostOfOwnership(car, numberOfYears) {
  const yearlyData = calculateYearlyBreakdown(car, numberOfYears);
  
  // Initial out-of-pocket
  let upfront;
  if (car.type === 'cash') {
    upfront = car.price;
  } else if (car.type === 'loan') {
    upfront = car.downPayment;
  } else {
    // lease
    upfront = car.leaseDown + car.acqFee;
  }
  
  // Aggregate totals across all years
  const totalPayments = yearlyData.reduce((sum, yearRow) => sum + yearRow.payment, 0);
  const totalRunning = yearlyData.reduce((sum, yearRow) => sum + yearRow.running, 0);
  const totalInterest = yearlyData.reduce((sum, yearRow) => sum + (yearRow.interest || 0), 0);
  
  // Residual value and disposition fee
  const finalValue = car.type !== 'lease' ? yearlyData[yearlyData.length - 1].vehicleValue : 0;
  const dispositionFees = yearlyData.reduce((sum, yearRow) => sum + (yearRow.dispFee || 0), 0);
  
  // Net cost calculation
  const netCost = upfront + totalPayments + totalRunning + dispositionFees - finalValue;
  const monthlyAverage = netCost / (numberOfYears * 12);
  
  return {
    upfront,
    tp: totalPayments,
    tr: totalRunning,
    ti: totalInterest,
    fv: finalValue,
    di: dispositionFees,
    net: netCost,
    mo: monthlyAverage,
    yr: yearlyData
  };
}

/**
 * Default car color palette
 * Assigned sequentially as cars are added
 */
const CAR_COLORS = ['#378ADD', '#1D9E75', '#D85A30', '#639922', '#7F77DD', '#BA7517'];

/**
 * Get color for a car based on its index
 * @param {number} carIndex - Zero-based car index
 * @returns {string} Hex color code
 */
function getColorForCar(carIndex) {
  return CAR_COLORS[carIndex % CAR_COLORS.length];
}
