sap.ui.define([], function () {
  "use strict";

  return {

    // formatter method contains the formatting logic
    // parameter iValue gets passed from the view ...
    // ... that uses the formatter
    checkbox: function (iValue) {


      if (iValue == 'X') { // iValue is X (Yes)

        return true;

      } else {  // iValue is  " " (No)

        return false;

      }

    }

  };

});