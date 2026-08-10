import React, { useState } from 'react';
import { CreditCardIcon, MapPinIcon, ShieldCheckIcon, BanknotesIcon } from '@heroicons/react/24/solid';

const Payment = () => {
  const [selectedPayment, setSelectedPayment] = useState('visa');

  // --- NEW: Dynamic Content for Payment Method ---
  const renderPaymentForm = () => {
    switch (selectedPayment) {
      case 'visa':
        return (
          <div className="p-4 ml-8 border-l-4 border-indigo-400 bg-indigo-50 rounded-b-lg space-y-3">
            <input
              type="text"
              placeholder="Card Number"
              className="w-full p-3 border rounded-md focus:ring-indigo-500 focus:border-indigo-500 text-gray-700"
              defaultValue="4242 42XX XXXX 4242 "
            />
            <div className="flex gap-4">
              <input
                type="text"
                placeholder="MM/YY"
                className="w-1/2 p-3 border rounded-md text-gray-700"
                defaultValue="12/26"
              />
              <input
                type="text"
                placeholder="CVC"
                className="w-1/2 p-3 border rounded-md text-gray-700"
                defaultValue="123"
              />
            </div>
            <input
              type="text"
              placeholder="Name on Card"
              className="w-full p-3 border rounded-md text-gray-700"
              defaultValue=""
            />
          </div>
        );
      case 'netbanking':
        return (
          <div className="p-4 ml-8 border-l-4 border-emerald-400 bg-emerald-50 rounded-b-lg space-y-3">
            <h4 className="font-semibold text-lg text-emerald-800 mb-2">Select Your Bank:</h4>
            <select className="w-full p-3 border rounded-md focus:ring-emerald-500 focus:border-emerald-500 text-gray-700 bg-white">
              <option>State Bank of India</option>
              <option>HDFC Bank</option>
              <option>ICICI Bank</option>
              <option>Axis Bank</option>
              <option>Other Banks...</option>
            </select>
            <p className="text-sm text-gray-600 pt-2">
              You will be redirected to your bank's website to complete the payment.
            </p>
          </div>
        );
      case 'upi':
        return (
          <div className="p-4 ml-8 border-l-4 border-yellow-400 bg-yellow-50 rounded-b-lg space-y-3 flex flex-col items-center">
            <h4 className="font-semibold text-xl text-yellow-800 mb-2">Scan to Pay via UPI</h4>

          
            <div className="w-48 h-48 bg-white border-4 border-gray-300 flex flex-col items-center justify-center shadow-lg rounded-xl">
              <div className="text-center text-gray-600 text-sm font-mono mb-2">
                 <img
                src="https://tse4.mm.bing.net/th/id/OIP.Zm6Wt1lQLcH0tmq1gwf0HQAAAA?cb=12&rs=1&pid=ImgDetMain&o=7&rm=3"
                alt="Open Scanner"
                className="w-35 h-50 rounded-lg shadow-md border border-gray-300 hover:scale-105 transition-transform duration-300"
              />
              </div>
            </div>


            <p className="text-sm text-gray-600 mt-3">
              Open your UPI app (Google Pay, Paytm, PhonePe, etc.) and scan the QR code.
            </p>
            <input
              type="text"
              placeholder="Or enter UPI ID (e.g., user@bank)"
              className="w-full p-3 border rounded-md focus:ring-yellow-500 focus:border-yellow-500 text-gray-700 mt-2"
            />
          </div>
        );
      default:
        return null;
    }
  };

  // --- Constants for Order Summary ---
  const itemTotal = 249.97;
  const shipping = 10.00;
  const discount = 20.00;
  const taxRate = 0.08;
  const subtotal = itemTotal + shipping - discount;
  const tax = subtotal * taxRate;
  const orderTotal = subtotal + tax;


  return (
    <div className="min-h-screen bg-gray-100 p-4 md:p-10">
      <div className="max-w-7xl mx-auto">

        {/* Checkout Header */}
        <h1 className="text-3xl font-bold text-gray-900 mb-8 border-b pb-2">
          Checkout: Select Payment Method
        </h1>

        <div className="flex flex-col lg:flex-row gap-8">

          {/* LEFT COLUMN: Shipping & Payment Details */}
          <div className="lg:w-3/5 space-y-6">

            {/* 1. SHIPPING ADDRESS SECTION (Kept simple) */}
            <div className="bg-white p-6 rounded-lg shadow-md border-t-4 border-yellow-500">
              <h2 className="text-xl font-semibold mb-3 flex items-center text-gray-800">
                <MapPinIcon className="h-6 w-6 mr-2 text-yellow-600" /> 1. Shipping Address
              </h2>
              <p className="ml-8 text-gray-700">
               agadi college  laxmeshwar gadag 582101
              </p>
            </div>

            {/* 2. PAYMENT METHOD SELECTION SECTION */}
            <div className="bg-white p-6 rounded-lg shadow-xl border-t-4 border-indigo-600">
              <h2 className="text-xl font-semibold mb-4 flex items-center text-gray-800">
                <CreditCardIcon className="h-6 w-6 mr-2 text-indigo-600" /> 2. Payment Method
              </h2>

              <div className="space-y-4">

                {/* Option 1: Credit/Debit Card */}
                <label className={`flex items-center p-3 border rounded-lg cursor-pointer transition duration-150 ${selectedPayment === 'visa' ? 'border-indigo-600 ring-2 ring-indigo-200 bg-indigo-50' : 'hover:bg-gray-50'}`}>
                  <input
                    type="radio"
                    name="payment"
                    value="visa"
                    checked={selectedPayment === 'visa'}
                    onChange={() => setSelectedPayment('visa')}
                    className="h-4 w-4 text-indigo-600 border-gray-300 focus:ring-indigo-600"
                  />
                  <span className="ml-3 font-medium text-gray-800">Credit or Debit Card</span>
                  <div className="ml-auto flex space-x-2">
                    <img src="https://upload.wikimedia.org/wikipedia/commons/4/41/Visa_Logo.png" alt="Visa" className="h-5" />
                    <img src="https://upload.wikimedia.org/wikipedia/commons/2/2a/Mastercard-logo.svg" alt="Mastercard" className="h-5" />
                  </div>
                </label>

                {/* Option 2: Net Banking */}
                <label className={`flex items-center p-3 border rounded-lg cursor-pointer transition duration-150 ${selectedPayment === 'netbanking' ? 'border-emerald-600 ring-2 ring-emerald-200 bg-emerald-50' : 'hover:bg-gray-50'}`}>
                  <input
                    type="radio"
                    name="payment"
                    value="netbanking"
                    checked={selectedPayment === 'netbanking'}
                    onChange={() => setSelectedPayment('netbanking')}
                    className="h-4 w-4 text-emerald-600 border-gray-300 focus:ring-emerald-600"
                  />
                  <span className="ml-3 font-medium text-gray-800">Net Banking</span>
                  <BanknotesIcon className="h-6 w-6 ml-auto text-emerald-600" />
                </label>

                {/* Option 3: UPI */}
                <label className={`flex items-center p-3 border rounded-lg cursor-pointer transition duration-150 ${selectedPayment === 'upi' ? 'border-yellow-600 ring-2 ring-yellow-200 bg-yellow-50' : 'hover:bg-gray-50'}`}>
                  <input
                    type="radio"
                    name="payment"
                    value="upi"
                    checked={selectedPayment === 'upi'}
                    onChange={() => setSelectedPayment('upi')}
                    className="h-4 w-4 text-yellow-600 border-gray-300 focus:ring-yellow-600"
                  />
                  <span className="ml-3 font-medium text-gray-800">UPI / QR Scan</span>
                  <img src="https://upload.wikimedia.org/wikipedia/commons/e/e1/UPI-Logo-vector.svg" alt="UPI" className="h-6 w-auto ml-auto" />
                </label>

                {/* Renders the specific form/scanner based on selection */}
                {renderPaymentForm()}

              </div>
            </div>
          </div>

          {/* RIGHT COLUMN: Order Summary & Place Order */}
          <div className="lg:w-2/5">
            <div className="bg-white p-6 rounded-lg shadow-xl sticky top-4 border-t-8 border-green-500">
              <h2 className="text-2xl font-bold mb-4 text-gray-900">Order Summary</h2>

              <div className="space-y-2 text-gray-700 text-sm">

                {/* 1. Subtotal (Items) */}
                <div className="flex justify-between"><span>Items ({/* Placeholder for item count */} 3):</span><span>${itemTotal.toFixed(2)}</span></div>

                {/* 2. Shipping */}
                <div className="flex justify-between"><span>Shipping & handling:</span><span>${shipping.toFixed(2)}</span></div>

                {/* 3. Promotional Discount */}
                <div className="flex justify-between text-red-600">
                  <span>Promotion Applied:</span>
                  <span className="font-semibold">-${discount.toFixed(2)}</span>
                </div>

                {/* 4. Subtotal after Discount */}
                <div className="flex justify-between border-t pt-2">
                  <span className="font-semibold">Subtotal:</span>
                  <span className="font-semibold">${subtotal.toFixed(2)}</span>
                </div>

                {/* 5. Estimated Tax */}
                <div className="flex justify-between">
                  <span>Estimated Tax (8%):</span>
                  <span>${tax.toFixed(2)}</span>
                </div>

                {/* 6. ORDER TOTAL */}
                <div className="flex justify-between border-t border-b py-3 text-lg font-bold text-gray-900">
                  <span>Order Total:</span>
                  <span className="text-2xl text-red-700">${orderTotal.toFixed(2)}</span>
                </div>
              </div>

              <button
                className="w-full mt-6 py-3 bg-yellow-500 text-gray-900 font-bold text-xl rounded-lg hover:bg-yellow-600 transition duration-150 shadow-lg"
                onClick={() => alert(`Placing order for $${orderTotal.toFixed(2)} using ${selectedPayment.toUpperCase()}...`)}
              >
                Place Your Order
              </button>

              <p className="text-xs text-center text-gray-500 mt-4 flex items-center justify-center">
                <ShieldCheckIcon className="h-4 w-4 mr-1 text-green-600" />
                Secure transaction guaranteed by Amazon Web Services.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Payment;