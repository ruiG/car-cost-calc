/**
 * Car Ownership Cost Calculator - State Management & Orchestration
 * 
 * Central state object (appState) and orchestration logic.
 * This is the "brain" that coordinates between calculations and rendering.
 */

/**
 * Global state object
 * All application state is stored here; mutation functions update it and trigger re-renders
 */
const appState = {
  // Cars array
  cars: [],
  
  // Comparison period (years)
  years: 5,
  
  // ID counter for generating unique car IDs
  nextCarId: 1,
  
  // Currently selected car for breakdown view
  activeCarId: null,
  
  // Chart.js instance storage (for cleanup on update)
  chartInstances: {},
  currency: 'USD',
  currencyOptions: ['USD', 'EUR', 'GBP', 'CAD', 'AUD', 'JPY', 'CNY'],
  
  // ==================== STATE MUTATIONS ====================
  
  /**
   * Add a new car to the fleet
   * Max 6 cars allowed
   */
  addCar() {
    if (this.cars.length >= 6) return;
    
    const newCar = createNewCar(this.nextCarId, getColorForCar(this.nextCarId - 1));
    this.nextCarId++;
    this.cars.push(newCar);
    
    // Set as active if first car
    if (this.activeCarId === null) {
      this.activeCarId = newCar.id;
    }
    
    this.render();
  },
  
  /**
   * Remove a car from the fleet
   */
  removeCar(carId) {
    this.cars = this.cars.filter(c => c.id !== carId);
    
    // Update active car if needed
    if (this.activeCarId === carId) {
      this.activeCarId = this.cars[0]?.id || null;
    }
    
    this.render();
  },
  
  /**
   * Update a numeric or string field on a car
   * Common fields: price, insurance, fuel, maintenance, downPayment, loanRate, loanTerm, leasePayment, etc.
   */
  updateCarField(carId, field, value) {
    const car = this.cars.find(c => c.id === carId);
    if (!car) return;
    
    // List of numeric fields that should be parsed
    const numericFields = [
      'price', 'insurance', 'fuel', 'maintenance', 'depRate',
      'downPayment', 'loanRate', 'loanTerm',
      'leasePayment', 'leaseTerm', 'leaseDown', 'acqFee', 'dispFee'
    ];
    
    if (numericFields.includes(field)) {
      car[field] = parsePositiveNumber(value);
    } else {
      car[field] = value;
    }
    
    // Update mini-stats for this car
    const tco = calculateTotalCostOfOwnership(car, this.years);
    updateMiniStats(carId, tco);
    
    // Update comparison and breakdown if there are cars
    if (this.cars.length > 0) {
      this.renderComparison();
      this.renderBreakdown();
    }
  },
  
  /**
   * Change car type (cash -> loan -> lease)
   */
  setCarType(carId, type) {
    const car = this.cars.find(c => c.id === carId);
    if (!car || car.type === type) return;
    
    car.type = type;
    this.render();
  },
  
  /**
   * Update comparison period
   */
  setComparisonYears(years) {
    if (years < 1 || years > 10) return;
    
    this.years = years;
    updateYearLabel(years);
    
    // Re-render all dependent views
    if (this.cars.length > 0) {
      this.renderComparison();
      this.renderBreakdown();
    }
  },
  
  setCurrency(currency) {
    if (!this.currencyOptions.includes(currency)) return;
    this.currency = currency;
    this.render();
  },
  
  /**
   * Set which car is being viewed in breakdown section
   */
  setActiveCarForBreakdown(carId) {
    this.activeCarId = carId;
    this.renderBreakdown();
  },
  
  // ==================== RENDER ORCHESTRATION ====================
  
  /**
   * Full re-render (used when structure changes: add/remove/type change)
   */
  render() {
    this.renderCars();
    this.renderComparison();
    this.renderBreakdown();
    this.toggleUI();
  },
  
  /**
   * Render car cards
   */
  renderCars() {
    const tcoList = this.cars.map(car => calculateTotalCostOfOwnership(car, this.years));
    renderCarCards(this.cars, 6, tcoList);
  },
  
  /**
   * Render comparison view (table + charts)
   */
  renderComparison() {
    if (this.cars.length === 0) return;
    
    const tcoList = this.cars.map(car => calculateTotalCostOfOwnership(car, this.years));
    renderComparisonTable(this.cars, tcoList);
    updateCharts(this.cars, tcoList, this.chartInstances, this.years);
  },
  
  /**
   * Render breakdown view (tabs + yearly table)
   */
  renderBreakdown() {
    if (this.cars.length === 0) return;
    
    const tcoList = this.cars.map(car => calculateTotalCostOfOwnership(car, this.years));
    renderYearlyBreakdown(this.cars, tcoList, this.activeCarId);
  },
  
  /**
   * Toggle empty state vs comparison UI visibility
   */
  toggleUI() {
    toggleEmptyState(this.cars.length === 0);
  }
};

/**
 * Initialize the application
 * Called once on page load; sets up event listeners
 */
function initializeApp() {
  // Year slider
  const yearSlider = getDom('yearSlider');
  if (yearSlider) {
    yearSlider.addEventListener('input', (e) => {
      appState.setComparisonYears(parseInt(e.target.value));
    });
  }

  const currencySelector = getDom('currencySelector');
  if (currencySelector) {
    appState.currencyOptions.forEach(code => {
      const option = document.createElement('option');
      option.value = code;
      option.textContent = code;
      if (code === appState.currency) option.selected = true;
      currencySelector.appendChild(option);
    });
    currencySelector.addEventListener('change', (e) => {
      appState.setCurrency(e.target.value);
    });
  }
  
  // Initial render (shows empty state)
  appState.toggleUI();
}

/**
 * Call this when the DOM is ready
 */
document.addEventListener('DOMContentLoaded', initializeApp);

// Also run immediately in case script loads after DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initializeApp);
} else {
  initializeApp();
}
