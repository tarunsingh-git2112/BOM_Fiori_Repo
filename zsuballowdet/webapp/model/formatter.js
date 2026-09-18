sap.ui.define([
], function() {
    'use strict';
    return{
        removeLeadingZeros:function(oVal){
            if(!!oVal){
                return oVal.replace(/^0+/, "") 
            }

        }
    }
    
});