var MainView;
sap.ui.define(
  ["sap/ui/core/mvc/Controller", "sap/ui/model/json/JSONModel"],
  /**
   * @param {typeof sap.ui.core.mvc.Controller} Controller
   */
  function (Controller, JSONModel) {
    "use strict";
    var MainLocalMDL, that, masName;
    return Controller.extend("zpaypfloan.controller.Main", {
      onInit: function () {
        MainView = this;
        this._oMultiInput = sap.ui.getCore().byId("idSwitchUserInput");
        this.branch = "N";
        this.zone = "N";

        MainLocalMDL = new JSONModel([]);
        this.getView().setModel(MainLocalMDL, "MainLocalMDL");
        MainLocalMDL.setSizeLimit("10000");

        this.getView()
          .getModel("MainLocalMDL")
          .setProperty("/PFPreclosureBtnType", "Transparent");
        this.getView()
          .getModel("MainLocalMDL")
          .setProperty("/PFLoanBtnType", "Transparent");

        var oRouter = sap.ui.core.UIComponent.getRouterFor(this);
        oRouter.attachRouteMatched(this.routeMatched, this);
      },

      // To show current selected view (when page is refreshed)
      routeMatched: function (oEvent) {
        var oParameters = oEvent.getParameters();
        this.flag = false;
        var sRouteName = oParameters.name; // Our route name
        if (sRouteName === "Loan") {
          this.onPressPFLoan();
        } else if (sRouteName === "PFclosure") {
          this.onPressPFclosure();
        }
      },

      _validateUser: function () {
        if (!this._ValidateDialog) {
          this._ValidateDialog = sap.ui.xmlfragment(
            "zpaypfloan.Fragment.Auth",
            this
          );
          this.getView().addDependent(this._ValidateDialog);
        }
        this._ValidateDialog.open();
      },

      onPressPFLoan: function () {
        masName = "Loan";
        // if (this.flag === false) { //Password used
        //   this._validateUser(); //Password used
        // }
        // if (this.flag) { //Password used
        //   this.flag = false; //Password used
        var oRouter = sap.ui.core.UIComponent.getRouterFor(this);
        oRouter.navTo("Loan");
        this.getView().getModel("oGlobalModel").setProperty("/Layout", "TwoColumnsMidExpanded");
        this.getView().getModel("MainLocalMDL").setProperty("/PFLoanBtnType", "Emphasized");
        this.getView().getModel("MainLocalMDL").setProperty("/PFPreclosureBtnType", "Transparent");
        that = this;
        // }
      },

      onPressPFclosure: function () {
        masName = "PFClosure"
        // if (this.flag === false) { //Password used
        //   this._validateUser(); //Password used
        // }
        // if (this.flag) { //Password used
        //   this.flag = false; //Password used
        this.getOwnerComponent().getRouter().navTo("PFclosure");
        var oRouter = sap.ui.core.UIComponent.getRouterFor(this);
        oRouter.navTo("PFclosure");
        this.getView().getModel("oGlobalModel").setProperty("/Layout", "TwoColumnsMidExpanded");
        this.getView().getModel("MainLocalMDL").setProperty("/PFLoanBtnType", "Transparent");
        this.getView().getModel("MainLocalMDL").setProperty("/PFPreclosureBtnType", "Emphasized");
        that = this;
        // }
      },

      //Password 
      onPressPassword: function () {

        var Enteredvalue = sap.ui.getCore().byId('idpassword').getValue();
        if (masName === "Loan") {
          var PW = "pfloan@123";
          //this.flag = true;
          if (Enteredvalue === PW) {
            this.flag = true;
            this.onPressPFLoan();
            this._ValidateDialog.close();
            sap.ui.getCore().byId('idpassword').setValueState("None");
            sap.ui.getCore().byId('idpassword').setValue("");
          } else {
            sap.ui.getCore().byId('idpassword').setValue("");
            sap.ui.getCore().byId('idpassword').setValueState("Error");
          }
        }
        if (masName === "PFClosure") {
          var PW = "preclosure@123";
          //this.flag = true;
          if (Enteredvalue === PW) {
            this.flag = true;
            this.onPressPFclosure();
            this._ValidateDialog.close();
            sap.ui.getCore().byId('idpassword').setValueState("None");
            sap.ui.getCore().byId('idpassword').setValue("");
          } else {
            sap.ui.getCore().byId('idpassword').setValue("");
            sap.ui.getCore().byId('idpassword').setValueState("Error");
          }
        }

      },

      //Password used
      onPressCancelpassword: function () {
        this._ValidateDialog.close();
      },


      //switch user
// onPressSwitchUser: function (oEvent, oSource, pernr) {
//   this._sourceController = oSource;
//   this._pernr = pernr;

//   if (!this.oSwitchUserDialog) {
//     this.oSwitchUserDialog = sap.ui.xmlfragment(
//       "zpaypfloan.Fragment.SwitchUserDialog",
//       this
//     );
//     this.getView().addDependent(this.oSwitchUserDialog);
//   }

//   this.oSwitchUserDialog.open();
// },

// onSwitchUserOk: function (oEvent) {
//   var otherUser = sap.ui.getCore().byId("idSwitchUserInput").getValue();

//   if (!otherUser) {
//     this.oSwitchUserDialog.close();
//     return;
//   }

//   this.oSwitchUserDialog.close();
//   sap.ui.getCore().byId("idSwitchUserInput").setValue("");
//   this.oSwitchUserDialog.destroy();
//   this.oSwitchUserDialog = null;

//   if (!this._sourceController || !this._pernr) {
//     sap.m.MessageBox.error("Unable to process request. Please try again.");
//     return;
//   }

//   this._sourceController.getEmployeeDetails(this._pernr, otherUser);
// },

onPressSwitchUser: function (oEvent, oSource, pernr) {
  if (!pernr || typeof pernr !== "string") {
    sap.m.MessageBox.error("Invalid employee number.");
    return;
  }

  this._sourceController = oSource;
  this._pernr = pernr;

  if (!this.oSwitchUserDialog) {
    this.oSwitchUserDialog = sap.ui.xmlfragment(
      "zpaypfloan.Fragment.SwitchUserDialog",
      this
    );
    this.getView().addDependent(this.oSwitchUserDialog);
  }

  this.oSwitchUserDialog.open();
},

onSwitchUserOk: function (oEvent) {

  var otherUser = sap.ui.getCore().byId("idSwitchUserInput").getValue();

  if (!otherUser) {
    this.oSwitchUserDialog.close();
    return;
  }

  this.oSwitchUserDialog.close();
  sap.ui.getCore().byId("idSwitchUserInput").setValue("");
  this.oSwitchUserDialog.destroy();
  this.oSwitchUserDialog = null;
  if (!this._sourceController) {
    sap.m.MessageBox.error("Controller not available.");
    return;
  }

  if (!this._pernr || typeof this._pernr !== "string") {
    sap.m.MessageBox.error("Employee number not available.");
    return;
  }

  this._sourceController.getEmployeeDetails(this._pernr, otherUser);
},
      onSwitchUserCancel: function () {
        this.oSwitchUserDialog.destroy();
        this.oSwitchUserDialog = null;
      },

      onSearch: function (oEvent) {
        // var sValue = oEvent.getParameter("value");
        var sValue = oEvent.mParameters.query;
        this.CompanyCode = sValue;
        if (this.CompanyCode === "") {
          this.CompanyCode = "*";
        }
        var uri =
          "(p_pernr='" +
          this.CompanyCode +
          "',p_branch='" +
          this.branch +
          "',p_ZZONE='" +
          this.zone +
          "')/Set";
        this._oValueHelpDialog.setModel(this.oValueHelpModel);
        sap.ui.core.Fragment.byId("EmpFrag", "idtable").bindItems({
          path: "/ZCDS_C_HR_PERNR_F4" + uri,
          template: sap.ui.core.Fragment.byId("EmpFrag", "template").clone(),
          templateShareable: false,
        });
      },
      handleValueHelpSelected: function (oEvent) {
        var oSelectedItem = oEvent.getParameter("selectedItem");
        this.EmpInput.setValue(
          oSelectedItem.getBindingContext().getObject().PERNR
        );
      },

      onConfirm: function (oEvent) {
        sap.ui
          .getCore()
          .byId("idSwitchUserInput")
          .setValue(
            oEvent.getSource().getBindingContext().getProperty("PERNR")
          );
        this._oValueHelpDialog.destroy();
      },
      fnCancel: function () {
        this._oValueHelpDialog.destroy();
        this.CompanyCode = "*";
        this.branch = "N";
        this.zone = "N";
      },
      onValueHelpWithSuggestionsRequested: function (oEvent) {
        this.oValueHelpModel = this.getOwnerComponent().getModel(
          "ValueHelpData"
        );
        this._oValueHelpDialog = sap.ui.xmlfragment(
          "EmpFrag",
          "zpaypfloan.Fragment.ValueHelpDialogFilterbarWithSuggestions",
          this
        );
        this.EmpInput = oEvent.getSource();
        this._oValueHelpDialog.open();
        this.CompanyCode = sap.ui
          .getCore()
          .byId("idSwitchUserInput")
          .getValue();
        sap.ui.core.Fragment.byId("EmpFrag", "idSrchPf").setValue(
          this.CompanyCode
        );
        if (this.CompanyCode === "") {
          this.CompanyCode = "*";
        }
        var uri =
          "(p_pernr='" +
          this.CompanyCode +
          "',p_branch='" +
          this.branch +
          "',p_ZZONE='" +
          this.zone +
          "')/Set";
        this._oValueHelpDialog.setModel(this.oValueHelpModel);
        sap.ui.core.Fragment.byId("EmpFrag", "idtable").bindItems({
          path: "/ZCDS_C_HR_PERNR_F4" + uri,
          template: sap.ui.core.Fragment.byId("EmpFrag", "template").clone(),
          templateShareable: false,
        });
      },
      fnSelectCheckBox: function () {
        var oSelected = sap.ui.core.Fragment.byId(
          "EmpFrag",
          "idBranchchk"
        ).getSelected();
        if (oSelected === true) {
          this.branch = "Y";
        } else {
          this.branch = "N";
        }

        var uri =
          "(p_pernr='" +
          this.CompanyCode +
          "',p_branch='" +
          this.branch +
          "',p_ZZONE='" +
          this.zone +
          "')/Set";
        this._oValueHelpDialog.setModel(this.oValueHelpModel);
        sap.ui.core.Fragment.byId("EmpFrag", "idtable").bindItems({
          path: "/ZCDS_C_HR_PERNR_F4" + uri,
          template: sap.ui.core.Fragment.byId("EmpFrag", "template").clone(),
          templateShareable: false,
        });
      },

      fnSelectCheckBoxzone: function () {
        var oSelected = sap.ui.core.Fragment.byId(
          "EmpFrag",
          "idZonechk"
        ).getSelected();
        if (oSelected === true) {
          this.zone = "Y";
        } else {
          this.zone = "N";
        }

        var uri =
          "(p_pernr='" +
          this.CompanyCode +
          "',p_branch='" +
          this.branch +
          "',p_ZZONE='" +
          this.zone +
          "')/Set";
        this._oValueHelpDialog.setModel(this.oValueHelpModel);
        sap.ui.core.Fragment.byId("EmpFrag", "idtable").bindItems({
          path: "/ZCDS_C_HR_PERNR_F4" + uri,
          template: sap.ui.core.Fragment.byId("EmpFrag", "template").clone(),
          templateShareable: false,
        });
      },
    });
  }
);
