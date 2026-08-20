sap.ui.define([
  "sap/ui/core/mvc/Controller",
  "sap/ui/model/json/JSONModel",
  "sap/ui/core/Fragment",
  "sap/m/MessageToast",
  "sap/m/MessageBox",
  'sap/m/Dialog',
  'sap/m/Button',
  'sap/m/Text',
  "sap/m/Label",
  "sap/m/TextArea",
  "sap/m/library",
  'sap/ui/layout/form/SimpleForm',

],
  function (Controller, JSONModel, Fragment, MessageToast, MessageBox, Dialog, Button, Text, Label, TextArea, MobileLibrary, SimpleForm) {
    "use strict";
     const ButtonType = MobileLibrary.ButtonType;

    var that,
      iPernr,
      pernr,
      oViewModel,
      oAppraisalYearMDL,
      oAppraisalDetailsMDL,
      oHeaderMDL,
      oPersonalInfoMDL,
      oQualificationMDL,
      oPromotionMDL,
      oTransferMDL,
      oTrainingDetailsMDL,
      oTrainingNeedMDL,
      oHealthMDL,
      oLeaveMDL,
      oDisciplinaryMDL,
      oKRAForZoHoMDL,
      oBusinessDimForBoMDL,
      oBusinessDimForZoHoMDL,
      oManagerialDimForZmBmBoMDL,
      oManagerialDimForZoHoMDL,
      oSelfAppraisalSumMDL,
      oSelfAppraisalComMDL,
      oSelfAppraisalAttachmentMDL,
      oQuaterlyAppraisalMDL,
      oOverallMarksMDL,
      oRepresentationAttachmentMDL,
      oBackEndModel,
      FYStartDate,
      FYEndDate,
      sRequestId,
      oTrainMDL,
      oTrainMDL1,
      TrainingMDL,
      iTableRowIndex,
      Trainingstatus,
      TrainingcalMDL,
      oDialog1;

    return Controller.extend("zpfappraisreq.controller.Appraisal", {

      onInit: function () {
        this.getOwnerComponent().getRouter().getRoute('Appraisal').attachPatternMatched(this._onObjectMatched, this);
      },

      _onObjectMatched: async function () {
        that = this;

        var fnGetuser = sap.ushell.Container.getService("UserInfo").getUser().getId();
        iPernr = fnGetuser.substring(2, 7);

        // iPernr = 13226;
        // iPernr = 31886;
        // iPernr = 33343; //non budgetry
        // iPernr = 35519;
        // iPernr = 33343;
        // iPernr = 31842;
        // iPernr = 21393;
        // iPernr = 31842; //budgetry 2024-2025
        // iPernr = 30085; //budgetry for 2025-2026
        // iPernr = 24080; //budgetry for 2025-2026


        that.getView().byId("idExitFull").setVisible(false);
        that.getView().getModel("oGlobalModel").setProperty("/ButtonVisible", false); // save, submit, cancel visibility set to false initially

        oViewModel = new JSONModel({

          // Added by Adii on 17.04.2026

          ShowSubParameter: false,

          busyPage: false,
          BusyPersonalInfo: false,
          BusyQualification: false,
          BusyPromotion: false,
          BusyTransfer: false,
          BusyTraining: false,
          BusyTrainingNeed: false,
          BusyHealth: false,
          BusyLeave: false,
          BusyDisciplinary: false,
          BusyKRAZmBm: false,
          BusyKRABo: false,
          BusyKRAZoHo: false,
          BusyBusinessDimBo: false,
          BusyBusinessDimZoHo: false,
          BusyManagerialDimZmBmBo: false,
          BusyManagerialDimZoHo: false,
          BusySelfAppraisalSum: false,
          BusySelfAppraisalCom: false,
          BusySelfAppraisalAttachment: false,
          BusyQuaterlyAppraisal: false,
          BusyOverallMarks: false,
          BusyRepresentation: false,
          BusyRepAttachment: false,
          delayPage: 0,
          BusyDelayPersonalInfo: 0,
          BusyDelayQualification: 0,
          BusyDelayPromotion: 0,
          BusyDelayTransfer: 0,
          BusyDelayTraining: 0,
          BusyDelayTrainingNeed: 0,
          BusyDelayHealth: 0,
          BusyDelayLeave: 0,
          BusyDelayDisciplinary: 0,
          BusyDelayKRAZmBm: 0,
          BusyDelayKRABo: 0,
          BusyDelayKRAZoHo: 0,
          BusyDelayBusinessDimBo: 0,
          BusyDelayBusinessDimZoHo: 0,
          BusyDelayManagerialDimZmBmBo: 0,
          BusyDelayManagerialDimZoHo: 0,
          BusyDelaySelfAppraisalSum: 0,
          BusyDelaySelfAppraisalCom: 0,
          BusyDelaySelfAppraisalAttachment: 0,
          BusyDelayQuaterlyAppraisal: 0,
          BusyDelayOverallMarks: 0,
          BusyDelayRepresentation: 0,
          BusyDelayRepAttachment: 0,
          Attachments: {
            SelfAppraisal: [],
            Representation: []
          },
          TableVisibility: {
            KRAforZmBm: false,
            KRAforBo: false,
            KRAforBo2:false, // added on 30-04-2026 by Ram
            KRAforZoHo: false,
            BusinessDimforBo: false,
            BusinessDimensionforZoHo: false,
            ManagerialDimforZmBmBo: false,
            ManagerialDimforZoHo: false,
            Budgetary:"Budgetary" // added on 04-05-2026 by Ram
          },

          RepresentationBtn: false,
          TrainCall: false,
          NonBudKRATableLength: 0,
          BusinessDimBoTableLength: 0,
          BusinessDimZoHoTableLength: 0,
          ManagerialDimZmBmBoTableLength: 0,
          ManagerialDimZoHoTableLength: 0,
          SelfAppraisalTableLength: 0,
          QuaterlyAppraisalLength: 0,
          OverallMarksTableLength: 0,
          quaterlyApprDate: new Date(2023, 2, 31)
        });

        that.getView().setModel(oViewModel, "ViewModel");

        oAppraisalYearMDL = new JSONModel([]);
        that.getView().setModel(oAppraisalYearMDL, "AppraisalYearMDL");

        oAppraisalDetailsMDL = new JSONModel([]);
        that.getView().setModel(oAppraisalDetailsMDL, "AppraisalDetailsMDL");

        if (sap.ui.Device.system.phone) {
          that.getView().byId("idAppYear").setVisible(false);
          that.getView().byId("idButt").setVisible(false);
          that.getView().byId("idAppYearMob").setVisible(true);
          that.getView().byId("idButMob").setVisible(true);
        } else {
          that.getView().byId("idAppYear").setVisible(true);
          that.getView().byId("idButt").setVisible(true);
          that.getView().byId("idAppYearMob").setVisible(false);
          that.getView().byId("idButMob").setVisible(false);
        }
        oHeaderMDL = new JSONModel([]);
        that.getView().setModel(oHeaderMDL, "HeaderMDL");

        oPersonalInfoMDL = new JSONModel([]);
        that.getView().setModel(oPersonalInfoMDL, "PersonalInfoMDL");

        oQualificationMDL = new JSONModel([]);
        that.getView().setModel(oQualificationMDL, "QualificationMDL");

        oPromotionMDL = new JSONModel([]);
        that.getView().setModel(oPromotionMDL, "PromotionMDL");

        oTransferMDL = new JSONModel([]);
        that.getView().setModel(oTransferMDL, "TransferMDL");

        oTrainingDetailsMDL = new JSONModel([]);
        that.getView().setModel(oTrainingDetailsMDL, "TrainingDetailsMDL");

        oTrainingNeedMDL = new JSONModel([]);
        that.getView().setModel(oTrainingNeedMDL, "TrainingNeedMDL");

        oHealthMDL = new JSONModel([]);
        that.getView().setModel(oHealthMDL, "HealthMDL");

        oLeaveMDL = new JSONModel([]);
        that.getView().setModel(oLeaveMDL, "LeaveMDL");

        oDisciplinaryMDL = new JSONModel([]);
        that.getView().setModel(oDisciplinaryMDL, "DisciplinaryMDL");

        oKRAForZoHoMDL = new JSONModel([]);
        that.getView().setModel(oKRAForZoHoMDL, "KRAForZoHoMDL");

        oBusinessDimForBoMDL = new JSONModel([]);
        that.getView().setModel(oBusinessDimForBoMDL, "BusinessDimForBoMDL");

        oBusinessDimForZoHoMDL = new JSONModel([]);
        that.getView().setModel(oBusinessDimForZoHoMDL, "BusinessDimForZoHoMDL");

        oManagerialDimForZmBmBoMDL = new JSONModel([]);
        that.getView().setModel(oManagerialDimForZmBmBoMDL, "ManagerialDimForZmBmBoMDL");

        oManagerialDimForZoHoMDL = new JSONModel([]);
        that.getView().setModel(oManagerialDimForZoHoMDL, "ManagerialDimForZoHoMDL");

        oSelfAppraisalSumMDL = new JSONModel([]);
        that.getView().setModel(oSelfAppraisalSumMDL, "SelfAppraisalSumMDL");

        oSelfAppraisalComMDL = new JSONModel([]);
        that.getView().setModel(oSelfAppraisalComMDL, "SelfAppraisalComMDL");

        oSelfAppraisalAttachmentMDL = new JSONModel([]);
        that.getView().setModel(oSelfAppraisalAttachmentMDL, "SelfAppraisalAttachmentMDL");

        oQuaterlyAppraisalMDL = new JSONModel([]);
        that.getView().setModel(oQuaterlyAppraisalMDL, "QuaterlyAppraisalMDL");

        oOverallMarksMDL = new JSONModel([]);
        that.getView().setModel(oOverallMarksMDL, "OverallMarksMDL");

        oTrainMDL = new JSONModel([]);
        that.getView().setModel(oTrainMDL, "oTrainMDL");

        oTrainMDL1 = new JSONModel([]);
        that.getView().setModel(oTrainMDL1, "oTrainMDL1");

        TrainingMDL = new JSONModel([]);
        that.getView().setModel(TrainingMDL, "TrainingMDL");

        TrainingcalMDL = new JSONModel([]);
        that.getView().setModel(TrainingcalMDL, "TrainingcalMDL");

        oRepresentationAttachmentMDL = new JSONModel([]);
        that.getView().setModel(oRepresentationAttachmentMDL, "RepresentationAttachmentMDL");


        that.getView().byId("budgetary").setVisible(false);
        that.getView().byId("nonBudgetary").setVisible(false);

        oBackEndModel = that.getOwnerComponent().getModel();

        await that.fnGetAppraisalYear();
        await that.fnGetHeader(iPernr, FYStartDate, FYEndDate);
        await that.fnGetAppraisalDetails(iPernr, FYStartDate, FYEndDate);
        await that.fnGetSections(iPernr, FYStartDate, FYEndDate);
      },

      //close button will appear on mobile device - for master-detail navigation
      handleClose: function () {
        var sLayout = "OneColumn";
        this.getView().getModel("oGlobalModel").setProperty("/Layout", sLayout);
      },

      fnGetAppraisalYear: async function () {
        try {
          oViewModel.setProperty("/busyPage", true);
          var afilters = [];
          afilters.push(new sap.ui.model.Filter("Identifier", sap.ui.model.FilterOperator.EQ, "FY_SEL_LIST_OFFICERS"));
          await new Promise((resolve, reject) => {
            oBackEndModel.read("/ValueHelpSet()", {
              filters: afilters,
              success: function (oData, response) {
                oAppraisalYearMDL.setData(oData.results);
                var CurrentYear = oData.results.filter(function (row) {
                  if (row.Flag1 == true) {
                    return row;
                  }
                });
                oAppraisalYearMDL.setProperty("/AppYear", CurrentYear[0].Key);
                FYStartDate = CurrentYear[0].Date1;
                FYEndDate = CurrentYear[0].Date2;
                oViewModel.setProperty("/SelectedDate", FYStartDate);
                oViewModel.setProperty("/busyPage", false);
                return resolve(oData);
              },
              error: function (error, response) {
                sap.m.MessageBox.error(JSON.parse(error.responseText).error.message.value);
                oViewModel.setProperty("/busyPage", false);
                return reject(error);
              }
            })
          });
        } catch (error) {
          oViewModel.setProperty("/busyPage", false);
          let sErrorMessage;
          if (JSON.parse(error.responseText).error) {
            sErrorMessage = JSON.parse(error.responseText).error.message.value;
          }
          MessageBox.error(sErrorMessage);
        }

        var iStartYear = new Date(FYStartDate).getFullYear();
        oViewModel.setProperty("/ShowSubParameter", iStartYear >= 2025);

        that._updateSubParameterColumn();

      },

      // Added by Adii on 17.04.2026

      _updateSubParameterColumn: function () {
        var bShow = oViewModel.getProperty("/ShowSubParameter");

        var aTableIds = [
          "idKRABo",
          "idKRABo2", // added on 30-04-2026 by ram
          "idKRABo3", // added on 08-05-2026 by ram
          "idKRAZoHo",
          "idBusinessDimensionZoHo"
        ];

        aTableIds.forEach(function (sId) {
          var oTable = that.byId(sId);
          if (!oTable) {
            return;
          }

          oTable.getColumns().forEach(function (oColumn) {
            var oLabel = oColumn.getLabel();
            if (oLabel && oLabel.getText() === "Sub Parameters") {
              oColumn.setVisible(bShow);
            }
          });

          oTable.invalidate();
        });
      },

      fnGetAppraisalDetails: async function (iPernr, FYStartDate, FYEndDate) {
        console.log("APPRAISAL DETAILS CALLED");
        try {
          oViewModel.setProperty("/busyPage", true);
          await new Promise((resolve, reject) => {
            var sAppraisalDetailsCall = encodeURIComponent("Pernr=" + iPernr + ",RequestId='',FiscalYearBegda=datetime'" + FYStartDate.toJSON().slice(0, FYStartDate.toJSON().indexOf(".")) + "',FiscalYearEndda=datetime'" + FYEndDate.toJSON().slice(0, FYEndDate.toJSON().indexOf(".")) + "'");
            oBackEndModel.read("/AppraisalDetailsSet(" + sAppraisalDetailsCall + ")", {
              success: async function (oData, response) {
                oAppraisalDetailsMDL.setData(oData);
                console.log(oData);
                // Added (10-07-2025:Adi)
                // iPernr = iPernr;
                console.log("RequestId =", oData.RequestId);
                sRequestId = oData.RequestId;
                // Added (10-07-2025:Adi)
                // that.getView().getModel("oGlobalModel").setProperty("/RequestId", sRequestId); 
                Trainingstatus = oData.Reqst;

                if (Trainingstatus === "06" || Trainingstatus === "07" || Trainingstatus === "08" || Trainingstatus === "09" || Trainingstatus === "10") {
                  oViewModel.oData.TrainCall = true;
                } else {
                  oViewModel.oData.TrainCall = false;
                }

                if (oData.RepresentationEditFlag == false) {
                  oViewModel.setProperty("/RepattachBtnInvisible", true);
                  oViewModel.setProperty("/RepresentationEditFlag", false);
                }
                if (oData.SubGroup == "G1" || oData.SubGroup == "G2" || oData.SubGroup == "G3" || oData.SubGroup == "G4" ||  // officers subgroup
                  oData.SubGroup == "G5" || oData.SubGroup == "G6" || oData.SubGroup == "G7" || oData.SubGroup == "G8") {
                  await that.fnGetAppraiseeInfo(iPernr, FYStartDate, FYEndDate); // Calls to get My Information data
                }
                else {
                  that.getView().byId("myInformation").setVisible(false);
                  that.getView().byId("budgetary").setVisible(false);
                  that.getView().byId("nonBudgetary").setVisible(false);   // added on 26/09/2023
                  that.getView().byId("selfAppraisal").setVisible(false);
                  that.getView().byId("summaryOfMarks").setVisible(false);
                  sap.m.MessageBox.information("Only Officers!");
                }
                oViewModel.setProperty("/busyPage", false);
                return resolve(oData);
              },
              error: function (error, response) {
                sap.m.MessageBox.error(JSON.parse(error.responseText).error.message.value);
                oViewModel.setProperty("/busyPage", false);
                return reject(error);
              }
            })
          });
        } catch (error) {
          oViewModel.setProperty("/busyPage", false);
          let sErrorMessage;
          if (JSON.parse(error.responseText).error) {
            sErrorMessage = JSON.parse(error.responseText).error.message.value;
          }
          MessageBox.error(sErrorMessage);
        }
      },

      fnGetSections: async function (iPernr, FYStartDate, FYEndDate) {
        try {
          oViewModel.setProperty("/busyPage", true);
          await new Promise((resolve, reject) => {
            oBackEndModel.callFunction("/GetSections", {
              urlParameters: {
                Pernr: iPernr,
                FisicalYearEndda: FYEndDate,
                FisicalYearBegda: FYStartDate,
              },
              success: function (oData, response) {
                var sSection = oData.results.filter(function (row) {
                  if (row.Key == "BUD") {
                    that.getView().byId("budgetary").setVisible(true);
                    // oViewModel.setProperty("/TableVisibility/Budgetary", row.Value); not in used added on 04-05-2026

                  }
                  if (row.Key == "NBUD") {
                    that.getView().byId("nonBudgetary").setVisible(true);
                  }
                });
                oViewModel.setProperty("/busyPage", false);
                return resolve(oData);
              },
              error: function (error, response) {
                oViewModel.setProperty("/busyPage", false);
                sap.m.MessageBox.error(JSON.parse(error.responseText).error.message.value);
                return reject(error);
              }
            })
          });
        } catch (error) {
          oViewModel.setProperty("/busyPage", false);
          let sErrorMessage;
          if (JSON.parse(error.responseText).error) {
            sErrorMessage = JSON.parse(error.responseText).error.message.value;
          }
          MessageBox.error(sErrorMessage);
        }
      },

      fnGetHeader: async function (iPernr, FYStartDate, FYEndDate) {
        debugger
        try {
          oViewModel.setProperty("/busyPage", true);
          await new Promise((resolve, reject) => {
            var sHeaderCall = encodeURIComponent("Pernr=" + iPernr + ",FiscalYearBegda=datetime'" + FYStartDate.toJSON().slice(0, FYStartDate.toJSON().indexOf(".")) + "',FiscalYearEndda=datetime'" + FYEndDate.toJSON().slice(0, FYEndDate.toJSON().indexOf(".")) + "'");
            oBackEndModel.read("/EmployeeInfoSet(" + sHeaderCall + ")", {
              success: function (oData, response) {
                pernr = iPernr.toString();
                var url = window.location.href.split('#')[0];
                if ((oData.Status == "LOGOUT") && (sap.ui.Device.system.phone) || (oData.Status == "LOGOUT") && 
                (url.includes("testbomhrms.bankofmaharashtra.bank.in")) || (oData.Status == "LOGOUT") && 
                ((url.includes("bomstaffhrms.bankofmaharashtra.bank.in")))) {
                  that.OTP();
                  // oHeaderMDL.setData(oData);
                  // oViewModel.setProperty("/busyPage", false);
                  // return resolve(oData);
                
                  
                }
                 else {
                  oHeaderMDL.setData(oData);
                  oViewModel.setProperty("/busyPage", false);
                  return resolve(oData);
                }
              },
              error: function (error, response) {
                sap.m.MessageBox.error(JSON.parse(error.responseText).error.message.value);
                oViewModel.setProperty("/busyPage", false);
                return reject(error);
              }
            })
          });
        } catch (error) {
          oViewModel.setProperty("/busyPage", false);
          let sErrorMessage;
          if (JSON.parse(error.responseText).error) {
            sErrorMessage = JSON.parse(error.responseText).error.message.value;
          }
          MessageBox.error(sErrorMessage);
        }
      },
      //Navigate to Home Page
      onNavToHomePage: function () {
        var oCrossAppNavigator = sap.ushell.Container.getService("CrossApplicationNavigation");
        oCrossAppNavigator.isIntentSupported(["Shell-home"])
          .done(function (aResponses) { })
          .fail(function () { });
        var hash = (oCrossAppNavigator && oCrossAppNavigator.hrefForExternal({
          target: {
            shellHash: "#Shell-home"
            // semanticObject: "Shell",
            // action: "home"
          }

        }));

        var url = window.location.href.split('#')[0] + hash;
        // sap.m.URLHelper.redirect(url, true);
        sap.m.URLHelper.redirect(url);
      },

      OTP: function () {
        var self = this;
        var oView = self.getView();
        var oDialog = new Dialog({
          title: '',
          type: 'Message',
          content: [
            new Text({
              text: 'Validate Captcha and OTP',
              labelFor: 'sOTP'
            }),
          ],
          beginButton: new Button({
            type: MobileLibrary.ButtonType.Yes,
            text: 'OK',
            press: function () {
              oDialog.destroy();
              that._fOTPSuccess();
            }
          }),
          endButton: new Button({
            text: 'Back',
            press: function () {
              that.onNavToHomePage();
              oDialog.destroy();
              // oDialog.close();
            }
          }),
          afterClose: function () {
            oDialog.destroy();
          }
        });
        oDialog.open();
      },

      _fOTPSuccess: function () {
        sap.ui.core.BusyIndicator.hide();

        var self = that;
        var oView = self.getView();

        oDialog1 = new Dialog({
          title: 'Validate your Captcha and OTP',
          contentWidth: "70%",
          contentHeight: "70%",
          content: [
            new SimpleForm({
              title: 'Validate your Captcha',
              layout: "ResponsiveGridLayout",
              editable: false,
              labelSpanXL: 3,
              labelSpanL: 3,
              labelSpanM: 3,
              labelSpanS: 12,
              adjustLabelSpan: true,
              emptySpanXL: 4,
              emptySpanL: 4,
              emptySpanM: 4,
              emptySpanS: 0,
              columnsXL: 1,
              columnsL: 1,
              columnsM: 1,
              singleContainerFullSize: false,
              content: [
                new TextArea({
                  editable: false,
                  id: 'generatecaptcha',
                }),
                new Button({
                  text: 'Refresh',
                  width: '80%',
                  id: 'idRefresh',
                  press: function () {
                    sap.ui.getCore().byId("idEotp").setVisible(false);
                    sap.ui.getCore().byId("sOTP").setVisible(false);
                    sap.ui.getCore().byId("idValidate").setVisible(false);
                    sap.ui.getCore().byId("captchacheck").setValue("");
                    var alpha = new Array("A", "B", "C", "D", "E", "F", "G", "H", "I", "J",
                      "K", "L", "M", "N", "O", "P", "Q", "R", "S", "T",
                      "U", "V", "W", "X", "Y", "Z", "a", "b", "c", "d",
                      "e", "f", "g", "h", "i", "j", "k", "l", "m", "n",
                      "o", "p", "q", "r", "s", "t", "u", "v", "w", "x",
                      "y", "z");
                    for (var i = 0; i < 6; i++) {
                      var a = alpha[Math.floor(Math.random() * alpha.length)];
                      var b = Math.ceil(Math.random() * 10) + "";
                      var c = alpha[Math.floor(Math.random() * alpha.length)];
                      var d = alpha[Math.floor(Math.random() * alpha.length)];
                      var e = Math.ceil(Math.random() * 10) + "";
                      var f = alpha[Math.floor(Math.random() * alpha.length)];
                      var g = alpha[Math.floor(Math.random() * alpha.length)];
                    }
                    self.code = a + " " + b + " " + " " + c + " " + d + " " + e + " " + f + " " + g;
                    self.bCode = self.code.split(" ").join("");
                    sap.ui.getCore().byId("generatecaptcha").setValue(self.bCode);
                  }
                }),
                new Label({
                  text: "Please Enter the Captcha"
                }),
                new TextArea('captchacheck', {
                  editable: true,
                  placeholder: 'Enter Captcha',
                  liveChange: function () {
                    $('#captchacheck').on("paste", function (e) {
                      e.preventDefault();
                    });

                  }
                }),
                new Button({
                  text: 'Check',
                  width: '80%',
                  id: 'idCheck',
                  press: function () {
                    self.Input1 = sap.ui.getCore().byId("generatecaptcha").getValue();
                    self.Input2 = sap.ui.getCore().byId("captchacheck").getValue();
                    if (self.Input1 === "") {
                      sap.m.MessageBox.error("Please enter the captcha");
                    }
                    else if (self.Input1 === self.Input2) {
                      sap.m.MessageBox.success("Enter captcha is correct", {
                        title: "Success",
                        actions: [sap.m.MessageBox.Action.OK],
                        EmphasizedAction: sap.m.MessageBox.Action.OK,
                        onClose: function (oAction) {
                          if (oAction === "OK") {
                            sap.ui.getCore().byId("captchacheck").setEditable(false);
                            sap.ui.getCore().byId("idCheck").setEnabled(false);
                            sap.ui.getCore().byId("idRefresh").setEnabled(false);
                            var oBackEndModel = that.getOwnerComponent().getModel();
                            oBackEndModel.setUseBatch(false);
                            sap.ui.core.BusyIndicator.show();

                            oBackEndModel.read("/OTPSet(Pernr='" + pernr + "',OTP_val='')", {
                              success: function (oData, response) {
                                sap.ui.core.BusyIndicator.hide();
                                sap.ui.getCore().byId("idEotp").setVisible(true);
                                sap.ui.getCore().byId("sOTP").setVisible(true);
                                sap.ui.getCore().byId("idValidate").setVisible(true);
                              }.bind(this),
                              error: (that._fBackEndInvocationError1)
                            });
                          }
                        }
                      });
                    }
                    else {
                      sap.m.MessageBox.error("Enter captcha is wrong", {
                        title: "Error",
                        actions: [sap.m.MessageBox.Action.OK],
                        EmphasizedAction: sap.m.MessageBox.Action.OK,
                        onClose: function (oAction) {
                          if (oAction === "OK") {
                            sap.ui.getCore().byId("captchacheck").setValue("");
                          }
                        }
                      });
                    }
                  }
                }),
                new Label({
                  text: 'Enter Your OTP',
                  labelFor: 'otp',
                  id: 'idEotp',
                  visible: false
                }),
                new TextArea('sOTP', {
                  width: '100%',
                  placeholder: 'Enter OTP',
                  maxLength: 6,
                  showExceededText: true,
                  visible: false
                })
              ]
            }),
          ],
          beginButton: new Button({
            type: MobileLibrary.ButtonType.Validate,
            text: 'Validate',
            id: 'idValidate',
            visible: false,
            press: function () {
              self._sOTP = sap.ui.getCore().byId('sOTP').getValue();
              if (self._sOTP == "") {
                sap.m.MessageBox.error("Please the OTP");
                return;
              }
              var regex = /^([0-9]+\.?[0-9]*|\.[0-9]+)$/;
              var sVal = self._sOTP;
              if (regex.test(sVal)) {
                self._sOTP;
              } else {
                sap.m.MessageBox.warning("Incorrect OTP", {
                  title: "Information",
                  actions: [MessageBox.Action.OK],
                  emphasizedAction: sap.m.MessageBox.Action.OK,
                  onClose: function (oAction) {
                    if (oAction === "OK") {
                      var url = window.location.href.split('#')[0];
                      if ((url.includes("testbomhrms.bankofmaharashtra.bank.in"))) {
                        window.location.href = "https://testbomhrms.bankofmaharashtra.bank.in/sap/public/bc/icf/logoff?sap-client=220";
                      }
                      if ((url.includes("bomstaffhrms.bankofmaharashtra.bank.in"))) {
                        window.location.href = "https://bomstaffhrms.bankofmaharashtra.bank.in/sap/public/bc/icf/logoff?sap-client=420";
                      }
                    }
                  }
                });
                return;
              }
              var oBackEndModel = that.getOwnerComponent().getModel();
              oBackEndModel.setUseBatch(false);
              sap.ui.core.BusyIndicator.show();
              oBackEndModel.read("/OTPSet(Pernr='" + pernr + "',OTP_val='" + self._sOTP + "')", {
                success: (that._fupdateOTPSuccess),
                error: (that._fBackEndInvocationError1)
              });
              oDialog1.destroy();
            }
          }),

          endButton: new Button({
            text: 'Cancel',
            press: function () {
              that.onNavToHomePage();
              oDialog1.destroy();
              // oDialog.close();
            }
          }),
          afterClose: function () {
            oDialog1.destroy();
          }
        });

        oDialog1.open();
        that.Captcha();
        that.CaptchaCopy();
      },
      Captcha: function () {
        var self = that;
        var alpha = new Array("A", "B", "C", "D", "E", "F", "G", "H", "I", "J",
          "K", "L", "M", "N", "O", "P", "Q", "R", "S", "T",
          "U", "V", "W", "X", "Y", "Z", "a", "b", "c", "d",
          "e", "f", "g", "h", "i", "j", "k", "l", "m", "n",
          "o", "p", "q", "r", "s", "t", "u", "v", "w", "x",
          "y", "z");
        for (var i = 0; i < 6; i++) {
          var a = alpha[Math.floor(Math.random() * alpha.length)];
          var b = Math.ceil(Math.random() * 10) + "";
          var c = alpha[Math.floor(Math.random() * alpha.length)];
          var d = alpha[Math.floor(Math.random() * alpha.length)];
          var e = Math.ceil(Math.random() * 10) + "";
          var f = alpha[Math.floor(Math.random() * alpha.length)];
          var g = alpha[Math.floor(Math.random() * alpha.length)];
        }
        var code = a + " " + b + " " + " " + c + " " + d + " " + e + " " + f + " " + g;
        var bCode = code.split(" ").join("");
        sap.ui.getCore().byId("generatecaptcha").setValue(bCode);
      },

//       _fupdateOTPSuccess: async function (oData) {

//     sap.ui.core.BusyIndicator.hide();

//     if (oData.Status == "X") {

//         await that.fnGetHeader(
//             iPernr,
//             FYStartDate,
//             FYEndDate
//         );

//         await that.fnGetAppraisalDetails(
//             iPernr,
//             FYStartDate,
//             FYEndDate
//         );

//         await that.fnGetSections(
//             iPernr,
//             FYStartDate,
//             FYEndDate
//         );

//     } else {

//         sap.m.MessageBox.error("Incorrect OTP", {
//             title: "Error",
//             actions: [sap.m.MessageBox.Action.OK],
//             EmphasizedAction: sap.m.MessageBox.Action.OK,
//             onClose: function () {

//                 var url = window.location.href.split('#')[0];

//                 if (url.includes("testbomhrms.bankofmaharashtra.bank.in")) {
//                     window.location.href =
//                         "https://testbomhrms.bankofmaharashtra.bank.in/sap/public/bc/icf/logoff?sap-client=220";
//                 }

//                 if (url.includes("bomstaffhrms.bankofmaharashtra.bank.in")) {
//                     window.location.href =
//                         "https://bomstaffhrms.bankofmaharashtra.bank.in/sap/public/bc/icf/logoff?sap-client=420";
//                 }
//             }
//         });
//     }
// },



_fupdateOTPSuccess: async function (oData) {

    sap.ui.core.BusyIndicator.hide();

    if (oData.Status == "X") {

        try {

            await that.fnGetHeader(
                iPernr,
                FYStartDate,
                FYEndDate
            );

            await that.fnGetAppraisalDetails(
                iPernr,
                FYStartDate,
                FYEndDate
            );

            await that.fnGetSections(
                iPernr,
                FYStartDate,
                FYEndDate
            );

        } catch (error) {

            sap.m.MessageBox.error(
                "Error while loading appraisal details after OTP validation."
            );
        }

    } else {

        sap.m.MessageBox.error("Incorrect OTP", {
            title: "Error",
            actions: [sap.m.MessageBox.Action.OK],
            emphasizedAction: sap.m.MessageBox.Action.OK,
            onClose: function () {

                var url = window.location.href.split('#')[0];

                if (url.includes("testbomhrms.bankofmaharashtra.bank.in")) {

                    window.location.href =
                        "https://testbomhrms.bankofmaharashtra.bank.in/sap/public/bc/icf/logoff?sap-client=220";

                }

                if (url.includes("bomstaffhrms.bankofmaharashtra.bank.in")) {

                    window.location.href =
                        "https://bomstaffhrms.bankofmaharashtra.bank.in/sap/public/bc/icf/logoff?sap-client=420";

                }
            }
        });
    }
},

      // _fupdateOTPSuccess: function (oData) {
      //   sap.ui.core.BusyIndicator.hide();
      //   if (oData.Status == "X") {
      //     that.fnGetHeader(iPernr, FYStartDate, FYEndDate);
      //   }
      //   else {
      //     sap.m.MessageBox.error("Incorrect OTP", {
      //       title: "Error",
      //       actions: [sap.m.MessageBox.Action.OK],
      //       EmphasizedAction: sap.m.MessageBox.Action.OK,
      //       onClose: function (oAction) {
      //         var url = window.location.href.split('#')[0];
      //         if ((url.includes("testbomhrms.bankofmaharashtra.bank.in"))) {
      //           window.location.href = "https://testbomhrms.bankofmaharashtra.bank.in/sap/public/bc/icf/logoff?sap-client=220";
      //         }
      //         if ((url.includes("bomstaffhrms.bankofmaharashtra.bank.in"))) {
      //           window.location.href = "https://bomstaffhrms.bankofmaharashtra.bank.in/sap/public/bc/icf/logoff?sap-client=420";
      //         }
      //       }
      //     });
      //   }
      // },

      CaptchaCopy: function () {
        $('#captchacheck').on("paste", function (e) {
          e.preventDefault();
        });
      },

      _fBackEndInvocationError1: function (oData, response) {
        sap.ui.core.BusyIndicator.hide();
        var Mssg = oData.responseText.slice(72, 97);
        sap.m.MessageBox.error(Mssg, {
          title: "Error",
          actions: [sap.m.MessageBox.Action.OK],
          EmphasizedAction: sap.m.MessageBox.Action.OK,
          onClose: function (oAction) {
            if (oAction === "OK") {
              that.onNavToHomePage();
              oDialog1.destroy();
            }
          }
        });
      },

      fnGetAppraiseeInfo: async function (Pernr, StartDate, EndDate) {
        await that.fnGetPersonalInfo(Pernr, StartDate, EndDate);
        that.fnGetQualification(Pernr, StartDate, EndDate);
        that.fnGetPromotion(Pernr, StartDate, EndDate);
        that.fnGetTransfer(Pernr, StartDate, EndDate);
        that.fnGetTrainingDetails(Pernr, StartDate, EndDate);
        that.fnGetTrainingNeed(Pernr, StartDate, EndDate);
        that.fnGetHealth(Pernr, StartDate, EndDate);
        that.fnGetLeave(Pernr, StartDate, EndDate);
        that.fnGetDisciplinary(Pernr, StartDate, EndDate);
      },

      fnGetPersonalInfo: async function (iPernr, StartDate, EndDate) {
        try {
          oViewModel.setProperty("/BusyPersonalInfo", true);
          await new Promise((resolve, reject) => {
            var sPersonalInfoCall = encodeURIComponent("Pernr=" + iPernr + ",FiscalYearBegda=datetime'" + StartDate.toJSON().slice(0, StartDate.toJSON().indexOf(".")) + "',FiscalYearEndda=datetime'" + EndDate.toJSON().slice(0, EndDate.toJSON().indexOf(".")) + "'")
            oBackEndModel.read("/PersonalInfoSet(" + sPersonalInfoCall + ")", {
              success: function (oData, response) {
                oPersonalInfoMDL.setData(oData);
                oViewModel.setProperty("/BusyPersonalInfo", false);
                return resolve(oData);
              },
              error: function (error, response) {
                sap.m.MessageBox.error(JSON.parse(error.responseText).error.message.value);
                oViewModel.setProperty("/BusyPersonalInfo", false);
                return reject(error);
              }
            })
          });
        } catch (error) {
          oViewModel.setProperty("/BusyPersonalInfo", false);
          let sErrorMessage;
          if (JSON.parse(error.responseText).error) {
            sErrorMessage = JSON.parse(error.responseText).error.message.value;
          }
          MessageBox.error(sErrorMessage);
        }
      },

      fnGetQualification: async function (iPernr, StartDate, EndDate) {
        try {
          oViewModel.setProperty("/BusyQualification", true);
          var afilters = [];
          afilters.push(new sap.ui.model.Filter("Pernr", sap.ui.model.FilterOperator.EQ, iPernr));
          afilters.push(new sap.ui.model.Filter("FiscalYearBegda", sap.ui.model.FilterOperator.EQ, StartDate));
          afilters.push(new sap.ui.model.Filter("FiscalYearEndda", sap.ui.model.FilterOperator.EQ, EndDate));
          await oBackEndModel.read("/QualificationSet()", {
            filters: afilters,
            success: function (oData, response) {
              oQualificationMDL.setData(oData.results);
              oData.results = oData.results.map(oQualificationMDL => {
                if (oQualificationMDL.Sltp2Text == "") {
                  oQualificationMDL.Specialisation = oQualificationMDL.Sltp1Text.concat(" (" + oQualificationMDL.Sltp1 + ") ");
                }
                else {
                  oQualificationMDL.Specialisation = oQualificationMDL.Sltp1Text.concat(" (" + oQualificationMDL.Sltp1 + ") " + ", " + oQualificationMDL.Sltp2Text + " (" + oQualificationMDL.Sltp2 + ")");
                }
              });
              oViewModel.setProperty("/BusyQualification", false);
            },
            error: function (error, response) {
              sap.m.MessageBox.error(JSON.parse(error.responseText).error.message.value);
              oViewModel.setProperty("/BusyQualification", false);
            }
          });
        } catch (error) {
          oViewModel.setProperty("/BusyQualification", false);
          let sErrorMessage;
          if (JSON.parse(error.responseText).error) {
            sErrorMessage = JSON.parse(error.responseText).error.message.value;
          }
          MessageBox.error(sErrorMessage);
        }
      },

      fnGetPromotion: async function (iPernr, StartDate, EndDate) {
        try {
          oViewModel.setProperty("/BusyPromotion", true);
          var afilters = [];
          var PromotionStartDate = new Date(1900, 3, 1, 12, 30);   // need all transfer from start - 08-06-2023
          afilters.push(new sap.ui.model.Filter("Pernr", sap.ui.model.FilterOperator.EQ, iPernr));
          afilters.push(new sap.ui.model.Filter("FiscalYearBegda", sap.ui.model.FilterOperator.EQ, PromotionStartDate));
          afilters.push(new sap.ui.model.Filter("FiscalYearEndda", sap.ui.model.FilterOperator.EQ, EndDate));
          await oBackEndModel.read("/PromotionSet()", {
            filters: afilters,
            success: function (oData, response) {
              oPromotionMDL.setData(oData.results);
              oViewModel.setProperty("/BusyPromotion", false);
            },
            error: function (error, response) {
              sap.m.MessageBox.error(JSON.parse(error.responseText).error.message.value);
              oViewModel.setProperty("/BusyPromotion", false);
            }
          });
        } catch (error) {
          oViewModel.setProperty("/BusyPromotion", false);
          let sErrorMessage;
          if (JSON.parse(error.responseText).error) {
            sErrorMessage = JSON.parse(error.responseText).error.message.value;
          }
          MessageBox.error(sErrorMessage);
        }
      },

      fnGetTransfer: async function (iPernr, StartDate, EndDate) {
        try {
          oViewModel.setProperty("/BusyTransfer", true);
          var afilters = [];
          var TransferStartDate = new Date(1900, 3, 1, 12, 30);  // need all transfer from start - 08-06-2023
          afilters.push(new sap.ui.model.Filter("Pernr", sap.ui.model.FilterOperator.EQ, iPernr));
          afilters.push(new sap.ui.model.Filter("FiscalYearBegda", sap.ui.model.FilterOperator.EQ, TransferStartDate));
          afilters.push(new sap.ui.model.Filter("FiscalYearEndda", sap.ui.model.FilterOperator.EQ, EndDate));
          await oBackEndModel.read("/TransferSet()", {
            filters: afilters,
            success: function (oData, response) {
              oTransferMDL.setData(oData.results);
              oViewModel.setProperty("/BusyTransfer", false);
            },
            error: function (error, response) {
              sap.m.MessageBox.error(JSON.parse(error.responseText).error.message.value);
              oViewModel.setProperty("/BusyTransfer", false);
            }
          });
        } catch (error) {
          oViewModel.setProperty("/BusyTransfer", false);
          let sErrorMessage;
          if (JSON.parse(error.responseText).error) {
            sErrorMessage = JSON.parse(error.responseText).error.message.value;
          }
          MessageBox.error(sErrorMessage);
        }
      },

      fnGetTrainingDetails: async function (iPernr, StartDate, EndDate) {
        try {
          oViewModel.setProperty("/BusyTraining", true);
          var afilters = [];
          afilters.push(new sap.ui.model.Filter("Pernr", sap.ui.model.FilterOperator.EQ, iPernr));
          afilters.push(new sap.ui.model.Filter("FiscalYearBegda", sap.ui.model.FilterOperator.EQ, StartDate));
          afilters.push(new sap.ui.model.Filter("FiscalYearEndda", sap.ui.model.FilterOperator.EQ, EndDate));
          await oBackEndModel.read("/TrainingDetailsSet()", {
            filters: afilters,
            success: function (oData, response) {
              oTrainingDetailsMDL.setData(oData.results);
              oViewModel.setProperty("/BusyTraining", false);
            },
            error: function (error, response) {
              sap.m.MessageBox.error(JSON.parse(error.responseText).error.message.value);
              oViewModel.setProperty("/BusyTraining", false);
            }
          });
        } catch (error) {
          oViewModel.setProperty("/BusyTraining", false);
          let sErrorMessage;
          if (JSON.parse(error.responseText).error) {
            sErrorMessage = JSON.parse(error.responseText).error.message.value;
          }
          MessageBox.error(sErrorMessage);
        }
      },

      fnGetTrainingNeed: async function (iPernr, StartDate, EndDate) {

        try {
          oViewModel.setProperty("/busyPage", true);
          oViewModel.setProperty("/BusyTrainingNeed", true);
          await new Promise((resolve, reject) => {
            oBackEndModel.callFunction("/FetchSelfApprTraining", {
              urlParameters: {
                Pernr: iPernr,
                FisicalYearEndda: EndDate,
                FisicalYearBegda: StartDate,
              },
              success: function (oData, response) {
                oViewModel.setProperty("/busyPage", false);
                oTrainingNeedMDL.setData(oData.results);
                oViewModel.setProperty("/BusyTrainingNeed", false);
                return resolve(oData);
              },
              error: function (error, response) {
                sap.m.MessageBox.error(JSON.parse(error.responseText).error.message.value);
                oViewModel.setProperty("/BusyTrainingNeed", false);
              }
            })
          });
        } catch (error) {
          oViewModel.setProperty("/BusyTrainingNeed", false);
          let sErrorMessage;
          if (JSON.parse(error.responseText).error) {
            sErrorMessage = JSON.parse(error.responseText).error.message.value;
          }
          MessageBox.error(sErrorMessage);
        }

        // try {
        //   oViewModel.setProperty("/BusyTrainingNeed", true);
        //   var afilters = [];
        //   afilters.push(new sap.ui.model.Filter("Pernr", sap.ui.model.FilterOperator.EQ, iPernr));
        //   afilters.push(new sap.ui.model.Filter("FiscalYearBegda", sap.ui.model.FilterOperator.EQ, StartDate));
        //   afilters.push(new sap.ui.model.Filter("FiscalYearEndda", sap.ui.model.FilterOperator.EQ, EndDate));
        //   await oBackEndModel.read("/TrainingNeedSet()", {
        //     filters: afilters,
        //     success: function (oData, response) {
        //       oTrainingNeedMDL.setData(oData.results);
        //       TrainingMDL.setData(oData.results);
        //       if (oData.results.length == "5") {
        //         that.getView().byId("idAdd").setEnabled(false);
        //       }
        //       oViewModel.setProperty("/BusyTrainingNeed", false);
        //     },
        //     error: function (error, response) {
        //       sap.m.MessageBox.error(JSON.parse(error.responseText).error.message.value);
        //       oViewModel.setProperty("/BusyTrainingNeed", false);
        //     }
        //   });
        // } catch (error) {
        //   oViewModel.setProperty("/BusyTrainingNeed", false);
        //   let sErrorMessage;
        //   if (JSON.parse(error.responseText).error) {
        //     sErrorMessage = JSON.parse(error.responseText).error.message.value;
        //   }
        //   MessageBox.error(sErrorMessage);
        // }
      },

      fnGetHealth: async function (iPernr, StartDate, EndDate) {
        try {
          oViewModel.setProperty("/BusyHealth", true);
          var afilters = [];
          afilters.push(new sap.ui.model.Filter("Pernr", sap.ui.model.FilterOperator.EQ, iPernr));
          afilters.push(new sap.ui.model.Filter("FiscalYearBegda", sap.ui.model.FilterOperator.EQ, StartDate));
          afilters.push(new sap.ui.model.Filter("FiscalYearEndda", sap.ui.model.FilterOperator.EQ, EndDate));
          await oBackEndModel.read("/HealthDetailsSet()", {
            filters: afilters,
            success: function (oData, response) {
              oHealthMDL.setData(oData.results);
              oViewModel.setProperty("/BusyHealth", false);
            },
            error: function (error, response) {
              sap.m.MessageBox.error(JSON.parse(error.responseText).error.message.value);
              oViewModel.setProperty("/BusyHealth", false);
            }
          });
        } catch (error) {
          oViewModel.setProperty("/BusyHealth", false);
          let sErrorMessage;
          if (JSON.parse(error.responseText).error) {
            sErrorMessage = JSON.parse(error.responseText).error.message.value;
          }
          MessageBox.error(sErrorMessage);
        }
      },

      fnGetLeave: async function (iPernr, StartDate, EndDate) {
        try {
          oViewModel.setProperty("/BusyLeave", true);
          var afilters = [];
          afilters.push(new sap.ui.model.Filter("Pernr", sap.ui.model.FilterOperator.EQ, iPernr));
          afilters.push(new sap.ui.model.Filter("FiscalYearBegda", sap.ui.model.FilterOperator.EQ, StartDate));
          afilters.push(new sap.ui.model.Filter("FiscalYearEndda", sap.ui.model.FilterOperator.EQ, EndDate));
          await oBackEndModel.read("/LeaveDetailsSet()", {
            filters: afilters,
            success: function (oData, response) {
              oLeaveMDL.setData(oData.results);
              oViewModel.setProperty("/BusyLeave", false);
            },
            error: function (error, response) {
              sap.m.MessageBox.error(JSON.parse(error.responseText).error.message.value);
              oViewModel.setProperty("/BusyLeave", false);
            }
          });
        } catch (error) {
          oViewModel.setProperty("/BusyLeave", false);
          let sErrorMessage;
          if (JSON.parse(error.responseText).error) {
            sErrorMessage = JSON.parse(error.responseText).error.message.value;
          }
          MessageBox.error(sErrorMessage);
        }
      },

      fnGetDisciplinary: async function (iPernr, StartDate, EndDate) {
        try {
          oViewModel.setProperty("/BusyDisciplinary", true);
          var afilters = [];
          afilters.push(new sap.ui.model.Filter("Pernr", sap.ui.model.FilterOperator.EQ, iPernr));
          afilters.push(new sap.ui.model.Filter("FiscalYearBegda", sap.ui.model.FilterOperator.EQ, StartDate));
          afilters.push(new sap.ui.model.Filter("FiscalYearEndda", sap.ui.model.FilterOperator.EQ, EndDate));
          await oBackEndModel.read("/DisciplinaryDetailsSet()", {
            filters: afilters,
            success: function (oData, response) {
              oDisciplinaryMDL.setData(oData.results);
              oViewModel.setProperty("/BusyDisciplinary", false);
            },
            error: function (error, response) {
              sap.m.MessageBox.error(JSON.parse(error.responseText).error.message.value);
              oViewModel.setProperty("/BusyDisciplinary", false);
            }
          });
        } catch (error) {
          oViewModel.setProperty("/BusyDisciplinary", false);
          let sErrorMessage;
          if (JSON.parse(error.responseText).error) {
            sErrorMessage = JSON.parse(error.responseText).error.message.value;
          }
          MessageBox.error(sErrorMessage);
        }
      },

      handleFullScreen: function () {
        var sLayout = "MidColumnFullScreen";
        that.getView().getModel("oGlobalModel").setProperty("/Layout", sLayout);
        that.getView().byId("idFull").setVisible(false);
        that.getView().byId("idExitFull").setVisible(true);
      },

      handleExitFullScreen: function () {
        var sLayout = "TwoColumnsMidExpanded";
        that.getView().getModel("oGlobalModel").setProperty("/Layout", sLayout);
        that.getView().byId("idFull").setVisible(true);
        that.getView().byId("idExitFull").setVisible(false);
      },

      //Event triggered on pressing QuickView
      handleSelectDialogPress: function (oEvent) {
        var oBtn = oEvent.getSource();
        if (!that.quickView) {
          that.quickView = sap.ui.xmlfragment("QuickView",
            "zpfappraisreq.fragment.QuickView", that);
          that.getView().addDependent(that.quickView);
        }
        that.quickView.openBy(oBtn);
      },

      //Get call based on selected year
      // handlePressYear: function (oEvent) {
      //   var FiscalYear = oEvent.oSource.mProperties.text;
      //   that.getView().getModel("AppraisalYearMDL").setProperty("/AppYear", FiscalYear);
      //   var Path = oEvent.oSource.oBindingContexts.AppraisalYearMDL.sPath.split("/")[1];
      //   FYStartDate = oAppraisalYearMDL.oData[Path].Date1;
      //   FYEndDate = oAppraisalYearMDL.oData[Path].Date2;
      //   oViewModel.setProperty("/SelectedDate", FYStartDate);

      //   that.getView().byId("budgetary").setVisible(false);
      //   that.getView().byId("nonBudgetary").setVisible(false);

      //   that.fnGetAppraisalDetails(iPernr, FYStartDate, FYEndDate); // refresh data;
      //   that.fnGetSections(iPernr, FYStartDate, FYEndDate);

      //   var sActiveTab = that.getView().byId("idObjectPageLayout").getSelectedSection();
      //   sActiveTab = sActiveTab.split("--")[sActiveTab.split("--").length - 1];

      //   if (sActiveTab == "myInformation") {
      //     that.fnGetAppraiseeInfo(iPernr, FYStartDate, FYEndDate);
      //     oViewModel.setProperty("/RepresentationBtn", false);
      //     that.getView().getModel("oGlobalModel").setProperty("/ButtonVisible", false);
      //   }
      //   if (sActiveTab == "budgetary") {
      //     //refresh the tables - 24.08.2023

      //     oViewModel.oData.TableVisibility.KRAforBo = false;
      //     oViewModel.oData.TableVisibility.KRAforZmBm = false;
      //     oViewModel.oData.TableVisibility.BusinessDimforBo = false;
      //     oViewModel.oData.TableVisibility.ManagerialDimforZmBmBo = false;

      //     oViewModel.setProperty("/RepresentationBtn", false);
      //     that.getView().getModel("oGlobalModel").setProperty("/ButtonVisible", false);

      //     // that.fnGetFormatDetails(iPernr, FYStartDate, FYEndDate);

      //     that.fnGetKRAforBoDetails("OBUD");
      //     that.fnGetKRAforZmBmDetails("MBUD");
      //     that.fnGetBusinessDimforBoDetails("BUD");
      //     that.fnGetManagerialDimforZmBmBoDetails("BUD");

      //   }
      //   if (sActiveTab == "nonBudgetary") {

      //     oViewModel.oData.TableVisibility.KRAforZoHo = false;
      //     oViewModel.oData.TableVisibility.BusinessDimensionforZoHo = false;
      //     oViewModel.oData.TableVisibility.ManagerialDimforZoHo = false;

      //     that.getView().getModel("oGlobalModel").setProperty("/ButtonVisible", false);
      //     oViewModel.setProperty("/RepresentationBtn", false);

      //     that.fnGetKRAforZoHoDetails("NBUD");
      //     that.fnGetBusinessDimensionforZoHoDetails("NBUD");
      //     that.fnGetManagerialDimforZoHoDetails("NBUD");

      //     // that.fnGetFormatDetails(iPernr, FYStartDate, FYEndDate);
      //   }
      //   if (sActiveTab == "selfAppraisal") {
      //     that.fnGetSelfAppraisal();
      //     oViewModel.setProperty("/RepresentationBtn", false);
      //     that.getView().getModel("oGlobalModel").setProperty("/ButtonVisible", true);
      //   }
      //   if (sActiveTab == "summaryOfMarks") {
      //     // that.fnGetFormatDetails(iPernr, FYStartDate, FYEndDate);
      //     that.GetSummaryOfMarks();
      //     if (Number(oAppraisalDetailsMDL.oData.Reqst) > 8) {
      //       oViewModel.setProperty("/RepresentationBtn", true);
      //     }
      //     else {
      //       oViewModel.setProperty("/RepresentationBtn", false);
      //     }
      //     that.getView().getModel("oGlobalModel").setProperty("/ButtonVisible", false);
      //     that.fnGetQuaterlyAppraisalDetails();
      //   }
      //   that.quickView.close();
      // },

      // Added by adii on 17.04.2026

      handlePressYear: function (oEvent) {
        var that = this;
        var FiscalYear = oEvent.oSource.mProperties.text;
        that.getView().getModel("AppraisalYearMDL").setProperty("/AppYear", FiscalYear);
        var Path = oEvent.oSource.oBindingContexts.AppraisalYearMDL.sPath.split("/")[1];
        FYStartDate = oAppraisalYearMDL.oData[Path].Date1;
        FYEndDate = oAppraisalYearMDL.oData[Path].Date2;

        oViewModel.setProperty("/SelectedDate", FYStartDate);

        var iStartYear = parseInt(FiscalYear.split("-")[0], 10);

        var iStartYear = new Date(FYStartDate).getFullYear();

        oViewModel.setProperty("/ShowSubParameter", iStartYear >= 2025);

        that._updateSubParameterColumn();

        that.getView().byId("budgetary").setVisible(false);
        that.getView().byId("nonBudgetary").setVisible(false);
        that.fnGetAppraisalDetails(iPernr, FYStartDate, FYEndDate);
        that.fnGetSections(iPernr, FYStartDate, FYEndDate);
        var sActiveTab = that.getView().byId("idObjectPageLayout").getSelectedSection();
        sActiveTab = sActiveTab.split("--")[sActiveTab.split("--").length - 1];
        if (sActiveTab === "myInformation") {
          that.fnGetAppraiseeInfo(iPernr, FYStartDate, FYEndDate);
          oViewModel.setProperty("/RepresentationBtn", false);
          that.getView().getModel("oGlobalModel").setProperty("/ButtonVisible", false);
        }

        if (sActiveTab === "budgetary") {

          oViewModel.setProperty("/TableVisibility/KRAforBo", false);
          oViewModel.setProperty("/TableVisibility/KRAforZmBm", false);
          oViewModel.setProperty("/TableVisibility/BusinessDimforBo", false);
          oViewModel.setProperty("/TableVisibility/ManagerialDimforZmBmBo", false);

          oViewModel.setProperty("/RepresentationBtn", false);
          that.getView().getModel("oGlobalModel").setProperty("/ButtonVisible", false);

          // ------------------Added on 30-04-2026 by Ram----------------------
         oViewModel.setProperty("/TableVisibility/KRAforBo2", false);
          if(iStartYear >= 2025){
            oViewModel.setProperty("/TableVisibility/KRAforBo2", true);
              that.fnGetKRAforZoHoDetails("NBUD");
              that.fnGetKRAforZmBmDetails("MBUD");
              that.fnGetBusinessDimforBoDetails("BUD");
              that.fnGetManagerialDimforZmBmBoDetails("BUD");
          }
          else{
              that.fnGetKRAforBoDetails("OBUD");
              that.fnGetKRAforZmBmDetails("MBUD");
              that.fnGetBusinessDimforBoDetails("BUD");
              that.fnGetManagerialDimforZmBmBoDetails("BUD");
          }

          //-------------------End--------------------------------------
          
          //---- commented by Ram on 30-04-2026------
          // that.fnGetKRAforBoDetails("OBUD");
          // that.fnGetKRAforZmBmDetails("MBUD");
          // that.fnGetBusinessDimforBoDetails("BUD");
          // that.fnGetManagerialDimforZmBmBoDetails("BUD");

          // -----------------End---------------------------------------
        }

        if (sActiveTab === "nonBudgetary") {

          oViewModel.setProperty("/TableVisibility/KRAforZoHo", false);
          oViewModel.setProperty("/TableVisibility/BusinessDimensionforZoHo", false);
          oViewModel.setProperty("/TableVisibility/ManagerialDimforZoHo", false);

          that.getView().getModel("oGlobalModel").setProperty("/ButtonVisible", false);
          oViewModel.setProperty("/RepresentationBtn", false);
          
          that.fnGetKRAforBoDetails("OBUD"); // Added by Ram on 08-05-2026
          that.fnGetKRAforZoHoDetails("NBUD");
          that.fnGetBusinessDimensionforZoHoDetails("NBUD");
          that.fnGetManagerialDimforZoHoDetails("NBUD");
        }

        if (sActiveTab === "selfAppraisal") {
          that.fnGetSelfAppraisal();
          oViewModel.setProperty("/RepresentationBtn", false);
          that.getView().getModel("oGlobalModel").setProperty("/ButtonVisible", true);
        }

        if (sActiveTab === "summaryOfMarks") {
          that.GetSummaryOfMarks();

          if (Number(oAppraisalDetailsMDL.oData.Reqst) > 8) {
            oViewModel.setProperty("/RepresentationBtn", true);
          } else {
            oViewModel.setProperty("/RepresentationBtn", false);
          }

          that.getView().getModel("oGlobalModel").setProperty("/ButtonVisible", false);
          that.fnGetQuaterlyAppraisalDetails();
        }

        that.quickView.close();
      },

      _getColorByState: function (oItem) {
        switch (oItem.getState()) {
          case "Error": return "red";
          case "Warning": return "orange";
          case "Success": return "green";
          case "Pending": return "blue";
          case "Approved": return "white";
        }
      },

      itemPress: function (oEvent) {
        var oItem = oEvent.getSource();
        //   aCustomData = oItem.getCustomData(),
        //   sTitle = aCustomData[0].getValue(),
        //   sIcon = aCustomData[1].getValue();

        var oPopover = new sap.m.Popover({
          contentWidth: "300px",
          title: "Status",
          // content: [new sap.m.HBox({
          //   items: [new sap.ui.core.Icon({
          //     src: sIcon, color: this._getColorByState(oItem)
          //   }).addStyleClass("sapUiSmallMarginBegin sapUiSmallMarginEnd"),
          //   new sap.m.FlexBox({
          //     width: "100%", renderType: "Bare", direction: "Column",
          //     items: [new sap.m.Title({ level: sap.ui.core.TitleLevel.H1, text: sTitle })]
          //   })]
          // }).addStyleClass("sapUiTinyMargin")],
          footer: [new sap.m.Toolbar({
            content: [new sap.m.ToolbarSpacer(), new sap.m.Button({
              text: "Close", press: function () {
                oPopover.close();
              }
            })]
          })]
        });
        oPopover.openBy(oItem);
      },

      onChangeSection: function (oEvent) {
        var oTabTitle = oEvent.getParameters().section.getProperty("title");

        if (oTabTitle == "My Information") {
          that.getView().getModel("oGlobalModel").setProperty("/ButtonVisible", false);
          that.fnGetAppraiseeInfo(iPernr, FYStartDate, FYEndDate); // Calls to get My Information data
          oViewModel.setProperty("/RepresentationBtn", false);
        }
        if (oTabTitle == "Budgetary") {
          //refresh the tables - 24.08.2023

          oViewModel.oData.TableVisibility.KRAforBo = false;
          oViewModel.oData.TableVisibility.KRAforZmBm = false;
          oViewModel.oData.TableVisibility.BusinessDimforBo = false;
          oViewModel.oData.TableVisibility.ManagerialDimforZmBmBo = false;

          that.getView().getModel("oGlobalModel").setProperty("/ButtonVisible", false);
          oViewModel.setProperty("/RepresentationBtn", false);

           // ------------------Added on 01-05-2026 by Ram----------------------

          if(FYStartDate.getFullYear() >= 2025){
            oViewModel.setProperty("/TableVisibility/KRAforBo2", true);
             that.fnGetKRAforZoHoDetails("NBUD");
             that.fnGetKRAforZmBmDetails();
             that.fnGetBusinessDimforBoDetails("BUD");
             that.fnGetManagerialDimforZmBmBoDetails("BUD");
          }
          else{
             oViewModel.setProperty("/TableVisibility/KRAforBo2", false);
             that.fnGetKRAforBoDetails();
             that.fnGetKRAforZmBmDetails();
             that.fnGetBusinessDimforBoDetails("BUD");
             that.fnGetManagerialDimforZmBmBoDetails("BUD");
          }

          //-------------------End--------------------------------------

          // commented on 01-05-2026 by Ram ---------------

          // that.fnGetKRAforBoDetails();
          // that.fnGetKRAforZmBmDetails();
          // that.fnGetBusinessDimforBoDetails("BUD");
          // that.fnGetManagerialDimforZmBmBoDetails("BUD");

          //-----------------------End-------------------------

          // that.fnGetFormatDetails(iPernr, FYStartDate, FYEndDate);
          // that.fnGetManagerialDimensionDetails(iPernr, FYStartDate, FYEndDate);
        }
        if (oTabTitle == "Non-Budgetary") {

          oViewModel.oData.TableVisibility.KRAforZoHo = false;
          oViewModel.oData.TableVisibility.BusinessDimensionforZoHo = false;
          oViewModel.oData.TableVisibility.ManagerialDimforZoHo = false;

          that.getView().getModel("oGlobalModel").setProperty("/ButtonVisible", false);
          oViewModel.setProperty("/RepresentationBtn", false);
          
           that.fnGetKRAforBoDetails();  // Added by Ram on 05-08-2026
          that.fnGetKRAforZoHoDetails("NBUD");
          that.fnGetBusinessDimensionforZoHoDetails("NBUD");
          that.fnGetManagerialDimforZoHoDetails("NBUD");

          // that.fnGetFormatDetails(iPernr, FYStartDate, FYEndDate);
          // that.fnGetManagerialDimensionDetails(iPernr, FYStartDate, FYEndDate);
        }
        if (oTabTitle == "Self Appraisal") {
          that.getView().getModel("oGlobalModel").setProperty("/ButtonVisible", true);
          that.fnGetSelfAppraisal();
          oViewModel.setProperty("/RepresentationBtn", false);
        }
        if (oTabTitle == "Summary of Marks") {
          that.getView().getModel("oGlobalModel").setProperty("/ButtonVisible", false);
          that.fnGetQuaterlyAppraisalDetails();
          // that.fnGetFormatDetails(iPernr, FYStartDate, FYEndDate);
          that.GetSummaryOfMarks();
          if (Number(oAppraisalDetailsMDL.oData.Reqst) > 8) {
            oViewModel.setProperty("/RepresentationBtn", true);
          }
          else {
            oViewModel.setProperty("/RepresentationBtn", false);
          }
        }
      },

      // fnGetKRAforBoDetails: async function (FormatType) {
      //   try {
      //     oViewModel.setProperty("/BusyKRABo", true);
      //     var afilters = [];
      //     afilters.push(new sap.ui.model.Filter("Pernr", sap.ui.model.FilterOperator.EQ, iPernr));
      //     afilters.push(new sap.ui.model.Filter("FiscalYearBegda", sap.ui.model.FilterOperator.EQ, FYStartDate));
      //     afilters.push(new sap.ui.model.Filter("FiscalYearEndda", sap.ui.model.FilterOperator.EQ, FYEndDate));
      //     // afilters.push(new sap.ui.model.Filter("FormatType", sap.ui.model.FilterOperator.EQ, FormatType));
      //     // afilters.push(new sap.ui.model.Filter("RequestId", sap.ui.model.FilterOperator.EQ, sRequestId));

      //     var oTable = that.getView().byId("idKRABo");
      //     oTable.bindAggregation("rows", {
      //       path: '/OfficerBudgetaryKRASet',
      //       filters: afilters,
      //       parameters: {
      //         countMode: 'Inline',
      //         numberOfExpandedLevels: 1
      //       }
      //     });

      //     oViewModel.setProperty("/TableVisibility/KRAforBo", true);
      //     oViewModel.setProperty("/BusyKRABo", false);
      //     oViewModel.refresh();

      //     // oTable.bindAggregation("rows", {
      //     //   path: '/FetchBudgetartyKRAs',
      //     //   urlParameters: {
      //     //     FormatType: FormatType,
      //     //     RequestId: sRequestId,
      //     //     FisicalYearEndda: FYEndDate,
      //     //     FisicalYearBegda: FYStartDate,
      //     //     Pernr: iPernr
      //     //   },
      //     //   parameters: {
      //     //     countMode: 'Inline',
      //     //     numberOfExpandedLevels: 1
      //     //   }
      //     // });
      //     // await new Promise((resolve, reject) => {
      //     //   oBackEndModel.callFunction("/FetchBudgetartyKRAs", {
      //     //     urlParameters: {
      //     //       Pernr: iPernr,
      //     //       FisicalYearEndda: FYEndDate,
      //     //       FisicalYearBegda: FYStartDate,
      //     //       FormatType: FormatType,
      //     //       RequestId: sRequestId
      //     //     },
      //     //     success: function (oData, response) {
      //     //       oKRAForBoMDL.setData(oData.results);
      //     //       var oTable = that.getView().byId("idKRABo").setModel(oKRAForBoMDL);
      //     //       oTable.bindAggregation("rows", {
      //     //         path: "/",
      //     //         parameters: {
      //     //               countMode: 'Inline',
      //     //               numberOfExpandedLevels: 1
      //     //         }
      //     //       });
      //     //       oViewModel.setProperty("/TableVisibility/KRAforBo", true);
      //     //       oViewModel.setProperty("/BusyKRABo", false);
      //     //       oViewModel.refresh();
      //     //       return resolve(oData);
      //     //     },
      //     //     error: function (error, response) {
      //     //       oViewModel.setProperty("/BusyManagerialDimZmBmBo", false);
      //     //       sap.m.MessageBox.error(JSON.parse(error.responseText).error.message.value);
      //     //       return reject(error);
      //     //     }
      //     //   })
      //     // });

      //   }
      //   catch (error) {
      //     oViewModel.setProperty("/BusyKRABo", false);
      //     let sErrorMessage;
      //     if (JSON.parse(error.responseText).error) {
      //       sErrorMessage = JSON.parse(error.responseText).error.message.value;
      //     }
      //     MessageBox.error(sErrorMessage);
      //   }
      // },

      fnGetKRAforBoDetails: function () {
        var that = this;
        oViewModel.setProperty("/BusyKRABo", true);
        var oDate = FYStartDate;
        var yyyy = oDate.getFullYear();
        var mm = String(oDate.getMonth() + 1).padStart(2, "0");
        var dd = String(oDate.getDate()).padStart(2, "0");
        var oHeaderData = oHeaderMDL.getData();
        var sBranchCode = oHeaderData.BranchCode || oHeaderData.OfficeCode || "";
        var sParentId = sBranchCode + yyyy + mm + dd;

        var afilters = [
          new sap.ui.model.Filter("ParentId", sap.ui.model.FilterOperator.EQ, sParentId),
          new sap.ui.model.Filter("Pernr", sap.ui.model.FilterOperator.EQ, iPernr),
          new sap.ui.model.Filter("FiscalYearBegda", sap.ui.model.FilterOperator.EQ, FYStartDate),
          new sap.ui.model.Filter("FiscalYearEndda", sap.ui.model.FilterOperator.EQ, FYEndDate)
        ];

        oBackEndModel.read("/OfficerBudgetaryKRASet", {
          filters: afilters,
          success: function (oData) {
            if (!oData.results || oData.results.length === 0) {
              // sap.m.MessageBox.information("No Budgetary KRA data returned");
              oViewModel.setProperty("/BusyKRABo", false);
              return;
            }
            // for(var i=0; i<oData.results.length; i++){
            //    if(oData.results[i].ParameterCode=="GVSCHM" || oData.results[i].ParameterCode==="DEPO" || oData.results[i].ParameterCode==="DCP"){
            //       oData.results[i].MaxMarks = "";

            //    }
            // }
            var oJsonModel = new sap.ui.model.json.JSONModel(oData.results);
            var oTable = that.byId("idKRABo");
            var oTable3 = that.byId("idKRABo3"); // added by ram on 11-05-2026
            

            oTable.setModel(oJsonModel);
            oTable.bindRows("/");
            oTable.setVisibleRowCount(Math.min(oData.results.length, 10));
            oTable.setMinAutoRowCount(5);

            // added by Ram on 11-05-2026
 

            oTable3.setModel(oJsonModel);
            oTable3.bindRows("/");
            oTable3.setVisibleRowCount(Math.min(oData.results.length, 10));
            oTable3.setMinAutoRowCount(5);

          // Added on 30-04-2026 by Ram ----------------------
            if(yyyy >= 2025){
              oViewModel.setProperty("/TableVisibility/KRAforBo2", true);
              oViewModel.setProperty("/TableVisibility/KRAforBo", false);
            }
            else{
               oViewModel.setProperty("/TableVisibility/KRAforBo2", false);
               oViewModel.setProperty("/TableVisibility/KRAforBo", true);
            }
          // ----------------------End-------------------------------------------

            oViewModel.setProperty("/BusyKRABo", false);
            //commented on 30-04-2026 by Ram-----
            // oViewModel.setProperty("/TableVisibility/KRAforBo", true);
            // oViewModel.setProperty("/BusyKRABo", false);
            //-------------------------------------end------
          },
          error: function () {
            oViewModel.setProperty("/BusyKRABo", false);
            sap.m.MessageBox.error("Error fetching Budgetary KRA");
          }
        });
      },
      // fnGetKRAforZmBmDetails: async function (FormatType) {
      //   try {
      //     oViewModel.setProperty("/BusyKRAZmBm", true);
      //     var afilters = [];
      //     afilters.push(new sap.ui.model.Filter("Pernr", sap.ui.model.FilterOperator.EQ, iPernr));
      //     afilters.push(new sap.ui.model.Filter("FiscalYearBegda", sap.ui.model.FilterOperator.EQ, FYStartDate));
      //     afilters.push(new sap.ui.model.Filter("FiscalYearEndda", sap.ui.model.FilterOperator.EQ, FYEndDate));
      //     // afilters.push(new sap.ui.model.Filter("FormatType", sap.ui.model.FilterOperator.EQ, FormatType));
      //     // afilters.push(new sap.ui.model.Filter("RequestId", sap.ui.model.FilterOperator.EQ, sRequestId));

      //     var oTable = that.getView().byId("idKRAZmBm");
      //     oTable.bindAggregation("rows", {
      //       path: '/ManagerBudgetaryKRASet',
      //       filters: afilters,
      //       parameters: {
      //         countMode: 'Inline',
      //         numberOfExpandedLevels: 1
      //       }
      //     });
      //     // oTable.bindAggregation("rows", {
      //     //   path: '/FetchBudgetartyKRAs',
      //     //   urlParameters: {
      //     //     Pernr: iPernr,
      //     //     FisicalYearEndda: FYEndDate,
      //     //     FisicalYearBegda: FYStartDate,
      //     //     FormatType: FormatType,
      //     //     RequestId: sRequestId
      //     //   },
      //     //   parameters: {
      //     //     countMode: 'Inline',
      //     //     numberOfExpandedLevels: 1
      //     //   }
      //     // });
      //     oViewModel.setProperty("/TableVisibility/KRAforZmBm", true);
      //     oViewModel.setProperty("/BusyKRAZmBm", false);
      //     oViewModel.refresh();
      //   }
      //   catch (error) {
      //     oViewModel.setProperty("/BusyKRAZmBm", false);
      //     let sErrorMessage;
      //     if (JSON.parse(error.responseText).error) {
      //       sErrorMessage = JSON.parse(error.responseText).error.message.value;
      //     }
      //     MessageBox.error(sErrorMessage);
      //   }
      // },

      fnGetKRAforZmBmDetails: function () {
        var that = this;

        oViewModel.setProperty("/BusyKRAZmBm", true);
        var oDate = FYStartDate;
        var yyyy = oDate.getFullYear();
        var mm = String(oDate.getMonth() + 1).padStart(2, "0");
        var dd = String(oDate.getDate()).padStart(2, "0");
        var oHeaderData = oHeaderMDL.getData();
        var sBranchCode = oHeaderData.BranchCode || oHeaderData.OfficeCode || "";
        var sParentId = sBranchCode + yyyy + mm + dd;

        var afilters = [
          new sap.ui.model.Filter("ParentId", sap.ui.model.FilterOperator.EQ, sParentId),
          new sap.ui.model.Filter("Pernr", sap.ui.model.FilterOperator.EQ, iPernr),
          new sap.ui.model.Filter("FiscalYearBegda", sap.ui.model.FilterOperator.EQ, FYStartDate),
          new sap.ui.model.Filter("FiscalYearEndda", sap.ui.model.FilterOperator.EQ, FYEndDate)
        ];

        oBackEndModel.read("/ManagerBudgetaryKRASet", {
          filters: afilters,
          success: function (oData) {
            if (!oData.results || oData.results.length === 0) {
              // sap.m.MessageBox.information("No Manager Budgetary KRA data found"); Commented on 30-04-2026 by Ram
              oViewModel.setProperty("/BusyKRAZmBm", false);
              return;
            }

            var oJsonModel = new sap.ui.model.json.JSONModel(oData.results);
            var oTable = that.byId("idKRAZmBm");

            oTable.setModel(oJsonModel);
            oTable.bindRows("/");
            oTable.setVisibleRowCount(Math.min(oData.results.length, 10));
            oTable.setMinAutoRowCount(5);

            oViewModel.setProperty("/TableVisibility/KRAforZmBm", true);
            oViewModel.setProperty("/BusyKRAZmBm", false);
          },
          error: function () {
            oViewModel.setProperty("/BusyKRAZmBm", false);
            sap.m.MessageBox.error("Error fetching Manager Budgetary KRA");
          }
        });
      },
      fnGetBusinessDimforBoDetails: async function (FormatType) {
        try {
          oViewModel.setProperty("/BusyBusinessDimBo", true);

          // BusinessDimForBoMDL
          await new Promise((resolve, reject) => {
            oBackEndModel.callFunction("/FetchBusinessDimensions", {
              urlParameters: {
                Pernr: iPernr,
                FisicalYearEndda: FYEndDate,
                FisicalYearBegda: FYStartDate,
                FormatType: FormatType,
                RequestId: sRequestId
              },
              success: function (oData, response) {
                oBusinessDimForBoMDL.setData(oData.results);
                if (oData.results.length > 0) {
                  oViewModel.setProperty("/TableVisibility/BusinessDimforBo", true);
                }
                oViewModel.setProperty("/BusyBusinessDimBo", false);
                oViewModel.setProperty("/BusinessDimBoTableLength", oData.results.length);
                return resolve(oData);
              },
              error: function (error, response) {
                oViewModel.setProperty("/BusyBusinessDimBo", false);
                sap.m.MessageBox.error(JSON.parse(error.responseText).error.message.value);
                return reject(error);
              }
            })
          });
        }
        catch (error) {
          oViewModel.setProperty("/BusyBusinessDimBo", false);
          let sErrorMessage;
          if (JSON.parse(error.responseText).error) {
            sErrorMessage = JSON.parse(error.responseText).error.message.value;
          }
          MessageBox.error(sErrorMessage);
        }
      },

      fnGetManagerialDimforZmBmBoDetails: async function (FormatType) {
        try {
          oViewModel.setProperty("/BusyManagerialDimZmBmBo", true);

          // ManagerialDimensionMDL
          await new Promise((resolve, reject) => {
            oBackEndModel.callFunction("/FetchManagerialDimensions", {
              urlParameters: {
                Pernr: iPernr,
                FisicalYearEndda: FYEndDate,
                FisicalYearBegda: FYStartDate,
                FormatType: FormatType,
                RequestId: sRequestId
              },
              success: function (oData, response) {
                oManagerialDimForZmBmBoMDL.setData(oData.results);
                if (oData.results.length > 0) {
                  oViewModel.setProperty("/TableVisibility/ManagerialDimforZmBmBo", true);
                }
                oViewModel.setProperty("/BusyManagerialDimZmBmBo", false);
                oViewModel.setProperty("/ManagerialDimZmBmBoTableLength", oData.results.length);
                return resolve(oData);
              },
              error: function (error, response) {
                oViewModel.setProperty("/BusyManagerialDimZmBmBo", false);
                sap.m.MessageBox.error(JSON.parse(error.responseText).error.message.value);
                return reject(error);
              }
            })
          });
        }
        catch (error) {
          oViewModel.setProperty("/BusyManagerialDimZmBmBo", false);
          let sErrorMessage;
          if (JSON.parse(error.responseText).error) {
            sErrorMessage = JSON.parse(error.responseText).error.message.value;
          }
          MessageBox.error(sErrorMessage);
        }
      },

      fnGetKRAforZoHoDetails: async function (FormatType) {
        try {
          oViewModel.setProperty("/BusyKRAZoHo", true);
          // KRAForZoHoMDL
          await new Promise((resolve, reject) => {
            oBackEndModel.callFunction("/FetchNonBudgetaryKRAs", {
              urlParameters: {
                Pernr: iPernr,
                FisicalYearEndda: FYEndDate,
                FisicalYearBegda: FYStartDate,
                FormatType: FormatType,
                RequestId: sRequestId
              },
              success: function (oData, response) {
                oKRAForZoHoMDL.setData(oData.results);
                if (oData.results.length > 0) {
                  oViewModel.setProperty("/TableVisibility/KRAforZoHo", true);
                  oViewModel.setProperty("/TableVisibility/KRAforBo", true);
                  
                  // oViewModel.setProperty("/TableVisibility/KRAforBo2", true);// added on 30-04-2026 by Ram
                  // oViewModel.setProperty("/TableVisibility/KRAforBo", false);// added on 30-04-2026 by Ram
                }
                oViewModel.setProperty("/BusyKRAZoHo", false);
                oViewModel.setProperty("/NonBudKRATableLength", oData.results.length);
                return resolve(oData);
              },
              error: function (error, response) {
                sap.m.MessageBox.error(JSON.parse(error.responseText).error.message.value);
                oViewModel.setProperty("/BusyKRAZoHo", false);
                return reject(error);
              }
            })
          });
        }
        catch (error) {
          oViewModel.setProperty("/BusyKRAZoHo", false);
          let sErrorMessage;
          if (JSON.parse(error.responseText).error) {
            sErrorMessage = JSON.parse(error.responseText).error.message.value;
          }
          MessageBox.error(sErrorMessage);
        }
      },

      fnGetBusinessDimensionforZoHoDetails: async function (FormatType) {
        try {
          oViewModel.setProperty("/BusyBusinessDimZoHo", true);
          // BusinessDimForZoHoMDL
          await new Promise((resolve, reject) => {
            oBackEndModel.callFunction("/FetchBusinessDimensions", {
              urlParameters: {
                Pernr: iPernr,
                FisicalYearEndda: FYEndDate,
                FisicalYearBegda: FYStartDate,
                FormatType: FormatType,
                RequestId: sRequestId
              },
              success: function (oData, response) {
                oBusinessDimForZoHoMDL.setData(oData.results);
                if (oData.results.length > 0) {
                  oViewModel.setProperty("/TableVisibility/BusinessDimensionforZoHo", true);
                }
                oViewModel.setProperty("/BusyBusinessDimZoHo", false);
                oViewModel.setProperty("/BusinessDimZoHoTableLength", oData.results.length);
                return resolve(oData);
              },
              error: function (error, response) {
                sap.m.MessageBox.error(JSON.parse(error.responseText).error.message.value);
                oViewModel.setProperty("/BusyBusinessDimZoHo", false);
                return reject(error);
              }
            })
          });
        }
        catch (error) {
          oViewModel.setProperty("/BusyBusinessDimZoHo", false);
          let sErrorMessage;
          if (JSON.parse(error.responseText).error) {
            sErrorMessage = JSON.parse(error.responseText).error.message.value;
          }
          MessageBox.error(sErrorMessage);
        }
      },

      fnGetManagerialDimforZoHoDetails: async function (FormatType) {
        try {
          oViewModel.setProperty("/BusyManagerialDimZoHo", true);
          // ManagerialDimensionMDL
          await new Promise((resolve, reject) => {
            oBackEndModel.callFunction("/FetchManagerialDimensions", {
              urlParameters: {
                Pernr: iPernr,
                FisicalYearEndda: FYEndDate,
                FisicalYearBegda: FYStartDate,
                FormatType: FormatType,
                RequestId: sRequestId
              },
              success: function (oData, response) {
                oManagerialDimForZoHoMDL.setData(oData.results);
                if (oData.results.length > 0) {
                  oViewModel.setProperty("/TableVisibility/ManagerialDimforZoHo", true);
                }
                oViewModel.setProperty("/BusyManagerialDimZoHo", false);
                oViewModel.setProperty("/ManagerialDimZoHoTableLength", oData.results.length);
                return resolve(oData);
              },
              error: function (error, response) {
                oViewModel.setProperty("/BusyManagerialDimZoHo", false);
                sap.m.MessageBox.error(JSON.parse(error.responseText).error.message.value);
                return reject(error);
              }
            })
          });
        }
        catch (error) {
          oViewModel.setProperty("/BusyManagerialDimZoHo", false);
          let sErrorMessage;
          if (JSON.parse(error.responseText).error) {
            sErrorMessage = JSON.parse(error.responseText).error.message.value;
          }
          MessageBox.error(sErrorMessage);
        }
      },

      fnGetFormatDetails: async function (iPernr, FYStartDate, FYEndDate) {
        try {
          oViewModel.setProperty("/BusyBudgetary", true);
          var afilters = [];
          afilters.push(new sap.ui.model.Filter("Pernr", sap.ui.model.FilterOperator.EQ, iPernr));
          afilters.push(new sap.ui.model.Filter("FiscalYearBegda", sap.ui.model.FilterOperator.EQ, FYStartDate));
          afilters.push(new sap.ui.model.Filter("FiscalYearEndda", sap.ui.model.FilterOperator.EQ, FYEndDate));
          await new Promise((resolve, reject) => {
            oBackEndModel.read("/FormatSet()", {
              filters: afilters,
              success: function (oData, response) {
                oData.results.map(item => {
                  if (item.FormatType === 'NBUD') {
                    // Handle KRA NB (KRAZoHo) Table, BDIM NB (BusinessDimZoHo) Table Visible 
                    oViewModel.oData.TableVisibility.KRAforZoHo = true;
                    that.fnGetKRAforZoHoDetails(iPernr, FYStartDate, FYEndDate, item.FormatType, item.Cadre, item.Office);

                    oViewModel.oData.TableVisibility.BusinessDimensionforZoHo = true;
                    that.fnGetBusinessDimensionforZoHoDetails(iPernr, FYStartDate, FYEndDate, item.FormatType, item.Cadre, item.Office);

                  }
                  else if (item.FormatType === 'OBUD') {
                    // if (item.Cadre === 'Officer') {
                    // Handle KRA Bud (KRAforBo) Table, BDIM Bud (BusinessDimBo) Table Visible 

                    oViewModel.oData.TableVisibility.KRAforBo = true;
                    that.fnGetKRAforBoDetails(iPernr, FYStartDate, FYEndDate, item.FormatType, item.Cadre, item.Office);

                    oViewModel.oData.TableVisibility.BusinessDimforBo = true;
                    that.fnGetBusinessDimforBoDetails(iPernr, FYStartDate, FYEndDate, item.FormatType, item.Cadre, item.Office);

                  }
                  else if (item.FormatType === 'MBUD') {
                    // Handle KRA Bud (KRAforZmBm) Table Visible 

                    oViewModel.oData.TableVisibility.KRAforZmBm = true;
                    that.fnGetKRAforZmBmDetails(iPernr, FYStartDate, FYEndDate, item.FormatType, item.Cadre, item.Office);
                  }
                  // }
                  that.fnGetManagerialDimensionDetails(iPernr, FYStartDate, FYEndDate, item.FormatType, item.Cadre, item.Office);
                  that.GetSummaryOfMarks(item.FormatType);
                })
                oViewModel.refresh();
                oViewModel.setProperty("/BusyBudgetary", false);
                return resolve(oData);
              },
              error: function (error, response) {
                sap.m.MessageBox.error(JSON.parse(error.responseText).error.message.value);
                oViewModel.setProperty("/BusyBudgetary", false);
                return reject(error);
              }
            })
          });
        }
        catch (error) {
          oViewModel.setProperty("/BusyBudgetary", false);
          let sErrorMessage;
          if (JSON.parse(error.responseText).error) {
            sErrorMessage = JSON.parse(error.responseText).error.message.value;
          }
          MessageBox.error(sErrorMessage);
        }
      },

      fnGetSelfAppraisal: async function () {
        console.log("sRequestId =", sRequestId);
        await that.fnGetSelfAppraisalSummary(iPernr, FYStartDate, FYEndDate);
        await that.fnGetSelfAppraisalParameters(iPernr, FYStartDate, FYEndDate);
        await that.fnGetSelfTrainValue(iPernr, FYStartDate, FYEndDate);
        await that.fnGetSelfTrainValueApr(iPernr, FYStartDate, FYEndDate);
        that.fnGetTrainInfo();
        that.fnGetAttachments();
      },

      fnGetSelfAppraisalSummary: async function (iPernr, FYStartDate, FYEndDate) {
        try {
          oViewModel.setProperty("/BusySelfAppraisalSum", true);
           var sSelfAppraisalSumCall = encodeURIComponent("Pernr=" + iPernr + ",RequestId='" + sRequestId + "',FiscalYearBegda=datetime'" + FYStartDate.toJSON().slice(0, FYStartDate.toJSON().indexOf(".")) + "',FiscalYearEndda=datetime'" + FYEndDate.toJSON().slice(0, FYEndDate.toJSON().indexOf(".")) + "'");
          await new Promise((resolve, reject) => {
            oBackEndModel.read("/SelfAppraisalSumSet(" + sSelfAppraisalSumCall + ")", {
              success: function (oData, response) {
                console.log(oData);
                oSelfAppraisalSumMDL.setData(oData);
                if (oData.Editable == false) {
                  that.getView().getModel("oGlobalModel").setProperty("/ButtonVisible", false);
                  oViewModel.setProperty("/attachBtnInvisible", true);
                  if (oData.ErrorMessage) {
                    sap.m.MessageBox.information(oData.ErrorMessage);
                  }
                }
                oViewModel.setProperty("/BusySelfAppraisalSum", false);
                return resolve(oData);
              },
              error: function (error, response) {
                sap.m.MessageBox.error(JSON.parse(error.responseText).error.message.value);
                that.getView().getModel("oGlobalModel").setProperty("/ButtonVisible", false);
                oViewModel.setProperty("/attachBtnInvisible", true);
                oViewModel.setProperty("/BusySelfAppraisalSum", false);
                return reject(error);
              }
            })
          });
        }
        catch (error) {
          oViewModel.setProperty("/BusySelfAppraisalSum", false);
          let sErrorMessage;
          if (JSON.parse(error.responseText).error) {
            sErrorMessage = JSON.parse(error.responseText).error.message.value;
          }
          MessageBox.error(sErrorMessage);
        }
      },

      fnGetSelfAppraisalParameters: async function (iPernr, FYStartDate, FYEndDate) {
        try {
          oViewModel.setProperty("/BusySelfAppraisalCom", true);
          var afilters = [];
          afilters.push(new sap.ui.model.Filter("Pernr", sap.ui.model.FilterOperator.EQ, iPernr));
          afilters.push(new sap.ui.model.Filter("FiscalYearBegda", sap.ui.model.FilterOperator.EQ, FYStartDate));
          afilters.push(new sap.ui.model.Filter("FiscalYearEndda", sap.ui.model.FilterOperator.EQ, FYEndDate));
          await new Promise((resolve, reject) => {
            oBackEndModel.read("/SelfAppraisalComSet()", {
              filters: afilters,
              success: function (oData, response) {
                oSelfAppraisalComMDL.setData(oData.results);
                oViewModel.setProperty("/SelfAppraisalTableLength", oData.results.length);
                oViewModel.setProperty("/BusySelfAppraisalCom", false);
                return resolve(oData);
              },
              error: function (error, response) {
                sap.m.MessageBox.error(JSON.parse(error.responseText).error.message.value);
                oViewModel.setProperty("/BusySelfAppraisalCom", false);
                return reject(error);
              }
            })
          });
        }
        catch (error) {
          oViewModel.setProperty("/BusySelfAppraisalCom", false);
          let sErrorMessage;
          if (JSON.parse(error.responseText).error) {
            sErrorMessage = JSON.parse(error.responseText).error.message.value;
          }
          MessageBox.error(sErrorMessage);
        }

      },
      fnGetSelfTrainValue: async function (iPernr, FYStartDate, FYEndDate) {
        try {
          oViewModel.setProperty("/BusyTrainingNeed", true);
          var afilters = [];
          afilters.push(new sap.ui.model.Filter("Pernr", sap.ui.model.FilterOperator.EQ, iPernr));
          afilters.push(new sap.ui.model.Filter("FiscalYearBegda", sap.ui.model.FilterOperator.EQ, FYStartDate));
          afilters.push(new sap.ui.model.Filter("FiscalYearEndda", sap.ui.model.FilterOperator.EQ, FYEndDate));
          await oBackEndModel.read("/TrainingNeedSet()", {
            filters: afilters,
            success: function (oData, response) {
              TrainingMDL.setData(oData.results);
              // TrainingcalMDL.setData(oData.results);
              if (oData.results.length == "5") {
                that.getView().byId("idAdd").setEnabled(false);
              }
              oViewModel.setProperty("/BusyTrainingNeed", false);
            },
            error: function (error, response) {
              sap.m.MessageBox.error(JSON.parse(error.responseText).error.message.value);
              oViewModel.setProperty("/BusyTrainingNeed", false);
            }
          });
        } catch (error) {
          oViewModel.setProperty("/BusyTrainingNeed", false);
          let sErrorMessage;
          if (JSON.parse(error.responseText).error) {
            sErrorMessage = JSON.parse(error.responseText).error.message.value;
          }
          MessageBox.error(sErrorMessage);
        }

        // try {
        //   oViewModel.setProperty("/busyPage", true);
        //   await new Promise((resolve, reject) => {
        //     oBackEndModel.callFunction("/FetchSelfApprTraining", {
        //       urlParameters: {
        //         Pernr: iPernr,
        //         FisicalYearEndda: FYEndDate,
        //         FisicalYearBegda: FYStartDate,
        //       },
        //       success: function (oData, response) {

        //         oViewModel.setProperty("/busyPage", false);
        //         TrainingcalMDL.setData(oData.results);
        //         return resolve(oData);
        //       },
        //       error: function (error, response) {
        //         oViewModel.setProperty("/busyPage", false);
        //         sap.m.MessageBox.error(JSON.parse(error.responseText).error.message.value);
        //         return reject(error);
        //       }
        //     })
        //   });
        // } catch (error) {
        //   oViewModel.setProperty("/busyPage", false);
        //   let sErrorMessage;
        //   if (JSON.parse(error.responseText).error) {
        //     sErrorMessage = JSON.parse(error.responseText).error.message.value;
        //   }
        //   MessageBox.error(sErrorMessage);
        // }
      },
      fnGetSelfTrainValueApr: async function (iPernr, FYStartDate, FYEndDate) {
        try {
          oViewModel.setProperty("/BusyTrainingNeed", true);
          var afilters = [];
          afilters.push(new sap.ui.model.Filter("Pernr", sap.ui.model.FilterOperator.EQ, iPernr));
          afilters.push(new sap.ui.model.Filter("FiscalYearBegda", sap.ui.model.FilterOperator.EQ, FYStartDate));
          afilters.push(new sap.ui.model.Filter("FiscalYearEndda", sap.ui.model.FilterOperator.EQ, FYEndDate));
          await oBackEndModel.read("/TrainingNeedAprSet()", {
            filters: afilters,
            success: function (oData, response) {
              oViewModel.setProperty("/BusyTrainingNeed", false);
              TrainingcalMDL.setData(oData.results);
            },
            error: function (error, response) {
              sap.m.MessageBox.error(JSON.parse(error.responseText).error.message.value);
              oViewModel.setProperty("/BusyTrainingNeed", false);
            }
          });
        } catch (error) {
          oViewModel.setProperty("/BusyTrainingNeed", false);
          let sErrorMessage;
          if (JSON.parse(error.responseText).error) {
            sErrorMessage = JSON.parse(error.responseText).error.message.value;
          }
          MessageBox.error(sErrorMessage);
        }
      },

      fnGetTrainInfo: function () {
        var afilters = [];
        afilters.push(new sap.ui.model.Filter("KeyField", sap.ui.model.FilterOperator.EQ, "APPRAISAL"));
        oBackEndModel.read("/TrainingParameterSet()", {
          filters: afilters,
          success: function (oData, response) {
            oTrainMDL.setData(oData.results);
          },
          error: function (error, response) {
            sap.m.MessageBox.error(JSON.parse(error.responseText).error.message.value);
            oViewModel.setProperty("/BusySelfAppraisalCom", false);
          }
        })
      },

      onAddAttachment: function (oEvent) {
        oViewModel.setProperty("/BusySelfAppraisalAttachment", true);

        var fileContent = oEvent.getParameter("files")[0] && oEvent.getParameter("files")[0];
        var oUploadCollection = oEvent.getSource();

        // Header Token
        var oCustomerHeaderToken = new sap.m.UploadCollectionParameter({
          name: "x-csrf-token",
          value: "securityTokenFromModel"
        });
        oUploadCollection.addHeaderParameter(oCustomerHeaderToken);

        var obj = {
          "FileContent": fileContent,
          "FileID": Math.floor(Math.random() * 143143),
        };

        // oViewModel.oData.Attachments.push(obj);
        oViewModel.oData.Attachments.SelfAppraisal.push(obj);

      },

      onBeforeUploadStarts: function (oEvent) {
        // Header Slug
        var oCustomerHeaderSlug = new sap.m.UploadCollectionParameter({
          name: "slug",
          value: oEvent.getParameter("fileName")
        });

        oEvent.getParameters().addHeaderParameter(oCustomerHeaderSlug);

        var i = that.getView().getModel();
        var c = new sap.m.UploadCollectionParameter({
          name: "x-csrf-token",
          value: i.getSecurityToken()
        });
        that.token = c.getProperty("value");

        var sAttachSection = "01";
        var sStartDate = FYStartDate.toJSON().slice(0, 10).replaceAll('-', '');
        var sEndDate = FYEndDate.toJSON().slice(0, 10).replaceAll('-', '');
        that.slug = iPernr + "|" + sRequestId + "|" + sAttachSection + "|" + oViewModel.oData.Attachments.SelfAppraisal[0].FileContent.name + "|" + sStartDate + "|" + sEndDate;

        var e = {
          "x-csrf-token": that.token,
          slug: that.slug
        };

        jQuery.ajax({
          type: "POST",
          url: i.sServiceUrl + "/AttachmentSet",
          headers: e,
          cache: false,
          contentType: false,
          processData: false,
          data: oViewModel.oData.Attachments.SelfAppraisal[0].FileContent,
          async: true,
          success: function (e) {
            // Attachment get call
            oViewModel.setProperty("/BusySelfAppraisalAttachment", false);
            oViewModel.oData.Attachments.SelfAppraisal = [];
            that.fnGetAttachments();
          },
          error: function (e) {
            oViewModel.setProperty("/BusySelfAppraisalAttachment", false);
          }
        })

      },

      fnGetAttachments: async function () {
        try {
          oViewModel.setProperty("/BusySelfAppraisalAttachment", true);
          var afilters = [];
          afilters.push(new sap.ui.model.Filter("Pernr", sap.ui.model.FilterOperator.EQ, iPernr));
          afilters.push(new sap.ui.model.Filter("RequestId", sap.ui.model.FilterOperator.EQ, sRequestId));
          afilters.push(new sap.ui.model.Filter("AttachSection", sap.ui.model.FilterOperator.EQ, "01"));
          afilters.push(new sap.ui.model.Filter("FiscalYearBegda", sap.ui.model.FilterOperator.EQ, FYStartDate));
          afilters.push(new sap.ui.model.Filter("FiscalYearEndda", sap.ui.model.FilterOperator.EQ, FYEndDate));
          await new Promise((resolve, reject) => {
            oBackEndModel.read("/AttachmentSet()", {
              filters: afilters,
              success: function (oData, response) {
                oSelfAppraisalAttachmentMDL.setData(oData.results);
                oViewModel.setProperty("/AttachmentLength", oData.results.length)
                oViewModel.setProperty("/BusySelfAppraisalAttachment", false);
                return resolve(oData);
              },
              error: function (error, response) {
                sap.m.MessageBox.error(error);
                oViewModel.setProperty("/BusySelfAppraisalAttachment", false);
                return reject(error);
              }
            })
          });
        } catch (error) {
          oViewModel.setProperty("/BusySelfAppraisalAttachment", false);
          let sErrorMessage;
          if (JSON.parse(error.responseText).error) {
            sErrorMessage = JSON.parse(error.responseText).error.message.value;
          }
          MessageBox.error(sErrorMessage);
        }
      },

      onFileDeleted: function () {

      },

      onFilenameLengthExceed: function () {

      },

      onFileSizeExceed: function () {
        sap.m.MessageBox.error("File Size Exceeded!")
      },

      onTypeMissmatch: function () {

      },

      onUploadComplete: function () {

      },

      onAttachmentItemOpen: function (oEvent) {
        let sMediaSrc = oEvent.getSource().getBindingContext("SelfAppraisalAttachmentMDL").getObject().__metadata.media_src;
        let sAttachmentURI = sMediaSrc.substring(sMediaSrc.indexOf("/sap/"), sMediaSrc.length);
        window.open(sAttachmentURI);
      },

      onDeleteFileItem: function (oEvent) {
        try {
          oViewModel.setProperty("/BusySelfAppraisalAttachment", true);
          var sAttachmentId = oEvent.getSource().getBindingContext("SelfAppraisalAttachmentMDL").getObject().AttachmentId;
          oBackEndModel.remove("/AttachmentSet(Pernr=" + iPernr + ",RequestId='" + encodeURIComponent(sRequestId) + "',AttachmentId='" + encodeURIComponent(sAttachmentId) + "')/$value", {
            success: function (oData, response) {
              that.fnGetAttachments();
              oViewModel.setProperty("/BusySelfAppraisalAttachment", false);
            },
            error: function (error, response) {
              sap.m.MessageBox.error(JSON.parse(error.responseText).error.message.value);
              oViewModel.setProperty("/BusySelfAppraisalAttachment", false);
            }
          });
        } catch (error) {
          oViewModel.setProperty("/BusySelfAppraisalAttachment", false);
          let sErrorMessage;
          if (JSON.parse(error.responseText).error) {
            sErrorMessage = JSON.parse(error.responseText).error.message.value;
          }
          MessageBox.error(sErrorMessage);
        }
      },

      onPressSave: function () {
        try {
          if (that.onValidate()) {
            if (TrainingMDL.oData.length == "0") {
              var sMessage = "Please enter Training Details.";
              var bCompact = !!that.getView().$().closest(".sapUiSizeCompact").length;
              sap.m.MessageBox.error(sMessage, {
                styleClass: bCompact ? "sapUiSizeCompact" : "",
              });
              return;
            }

            var categorySubcategorySet = new Set();

            for (var i = 0; i < TrainingMDL.oData.length; i++) {
              var category = TrainingMDL.oData[i].Category;
              var subCategory = TrainingMDL.oData[i].SubCategory;

              var categorySubcategoryKey = category + "|" + subCategory;

              if (categorySubcategorySet.has(categorySubcategoryKey)) {
                var sMessage = "Please select a different training category and subcategory.";
                var bCompact = !!that.getView().$().closest(".sapUiSizeCompact").length;
                sap.m.MessageBox.error(sMessage, {
                  styleClass: bCompact ? "sapUiSizeCompact" : "",
                });
                return;
              }

              categorySubcategorySet.add(categorySubcategoryKey);

              if (TrainingMDL.oData[i].Category == "") {
                var sMessage = "Please enter Category Details.";
                var bCompact = !!that.getView().$().closest(".sapUiSizeCompact").length;
                sap.m.MessageBox.error(sMessage, {
                  styleClass: bCompact ? "sapUiSizeCompact" : "",
                });
                return;
              }

              if (TrainingMDL.oData[i].SubCategory == "") {
                var sMessage = "Dear user, you recently refreshed the training category. Kindly select a valid training subcategory before saving the appraisal.";
                var bCompact = !!that.getView().$().closest(".sapUiSizeCompact").length;
                sap.m.MessageBox.error(sMessage, {
                  styleClass: bCompact ? "sapUiSizeCompact" : "",
                });
                return;
              }

              TrainingMDL.oData[i].Pernr = parseInt(iPernr);
            }

            oViewModel.setProperty("/busyPage", true);
            var oPayload = {};
            oPayload = oSelfAppraisalSumMDL.oData;
            oPayload.TrainingNeed = TrainingMDL.oData;
            oPayload.RequestStatus = "04";
            oPayload.Comments = oSelfAppraisalComMDL.oData;
            oBackEndModel.setUseBatch(true);
            oBackEndModel.create("/SelfAppraisalSumSet()", oPayload, {
              success: function (oData, response) {
                oViewModel.setProperty("/busyPage", false);
                if (response.statusCode == "201") {
                  sap.m.MessageBox.success("Self Appraisal Form has been saved successfully!", {
                    onClose: function () {
                      that.fnGetSelfAppraisal();
                    }
                  });
                }
              },
              error: function (error, response) {
                sap.m.MessageBox.error(JSON.parse(error.responseText).error.message.value);
                oViewModel.setProperty("/busyPage", false);
              }
            });
          }
        } catch (error) {
          oViewModel.setProperty("/busyPage", false);
          let sErrorMessage;
          if (error.responseText && JSON.parse(error.responseText).error) {
            sErrorMessage = JSON.parse(error.responseText).error.message.value;
          } else {
            sErrorMessage = "An unknown error occurred.";
          }
          sap.m.MessageBox.error(sErrorMessage);
        }
      },


      onValidate: function () {
        if (that.getView().byId("idHighlights").getValueState() == "Error") {
          return false;
        } else return true;
      },
      //Added validation for training subcatagory
      onPressSubmit: function () {
        try {
          if (that.onValidate()) {
            for (var i = 0; i < TrainingMDL.oData.length; i++) {
              if (TrainingMDL.oData[i].SubCategory === "") {
                var sMessage = "Dear user, you recently refreshed the training category. Kindly select a valid training subcategory before submitting the appraisal.";
                var bCompact = !!that.getView().$().closest(".sapUiSizeCompact").length;
                sap.m.MessageBox.error(sMessage, {
                  styleClass: bCompact ? "sapUiSizeCompact" : "",
                });
                return;
              }
            }
            var dialog = new sap.m.Dialog({
              title: 'Confirmation',
              type: 'Message',
              content: new sap.m.Text({ text: 'Self Appraisal Form cannot be edited once submitted. Are you sure you want to submit the form?' }),
              beginButton: new sap.m.Button({
                text: 'Yes',
                press: function () {
                  oViewModel.setProperty("/busyPage", true);
                  var oPayload = {};
                  oPayload = oSelfAppraisalSumMDL.oData;
                  for (var i = 0; i < TrainingMDL.oData.length; i++) {
                    TrainingMDL.oData[i].Pernr = parseInt(iPernr);
                  }
                  oPayload.TrainingNeed = TrainingMDL.oData;
                  oPayload.RequestStatus = "05";
                  oPayload.Comments = oSelfAppraisalComMDL.oData;
                  oBackEndModel.setUseBatch(true);
                  oBackEndModel.create("/SelfAppraisalSumSet()", oPayload, {
                    success: function (oData, response) {
                      oViewModel.setProperty("/busyPage", false);
                      if (response.statusCode == "201") {
                        sap.m.MessageBox.success("Self Appraisal Form has been submmitted successfully!", {
                          onClose: function () {
                            that.fnGetSelfAppraisal();
                          }
                        });
                      }
                    },
                    error: function (error, response) {
                      sap.m.MessageBox.error(JSON.parse(error.responseText).error.message.value);
                      oViewModel.setProperty("/busyPage", false);
                    }
                  });
                  dialog.close();
                }
              }),
              endButton: new sap.m.Button({
                text: 'No',
                press: function () {
                  dialog.close();
                }
              }),
              afterClose: function () {
                dialog.destroy();
              }
            });
            dialog.open();
          }
        }
        catch (error) {
          oViewModel.setProperty("/busyPage", false);
          let sErrorMessage;
          if (JSON.parse(error.responseText).error) {
            sErrorMessage = JSON.parse(error.responseText).error.message.value;
          }
          MessageBox.error(sErrorMessage);
        }
      },

      onPressCancel: function () {
        oSelfAppraisalSumMDL.oData = [];
        oSelfAppraisalComMDL.oData = [];
        oSelfAppraisalAttachmentMDL.oData = [];
        that.fnGetSelfAppraisal();
      },

      fnGetQuaterlyAppraisalDetails: async function () {
        try {
          oViewModel.setProperty("/BusyQuaterlyAppraisal", true);
          var afilters = [];
          afilters.push(new sap.ui.model.Filter("Pernr", sap.ui.model.FilterOperator.EQ, iPernr));
          afilters.push(new sap.ui.model.Filter("FiscalYearBegda", sap.ui.model.FilterOperator.EQ, FYStartDate));
          afilters.push(new sap.ui.model.Filter("FiscalYearEndda", sap.ui.model.FilterOperator.EQ, FYEndDate));
          await new Promise((resolve, reject) => {
            oBackEndModel.read("/QuarterlyAppraisalSet()", {
              filters: afilters,
              success: function (oData, response) {
                oQuaterlyAppraisalMDL.setData(oData.results);
                oViewModel.setProperty("/QuaterlyAppraisalLength", oData.results.length);
                oViewModel.setProperty("/BusyQuaterlyAppraisal", false);
                return resolve(oData);
              },
              error: function (error, response) {
                sap.m.MessageBox.error(error);
                oViewModel.setProperty("/BusyQuaterlyAppraisal", false);
                return reject(error);
              }
            })
          });
        } catch (error) {
          oViewModel.setProperty("/BusyQuaterlyAppraisal", false);
          let sErrorMessage;
          if (JSON.parse(error.responseText).error) {
            sErrorMessage = JSON.parse(error.responseText).error.message.value;
          }
          MessageBox.error(sErrorMessage);
        }
      },

      GetSummaryOfMarks: async function () {
        try {
          oViewModel.setProperty("/BusyOverallMarks", true);
          var afilters = [];
          afilters.push(new sap.ui.model.Filter("Pernr", sap.ui.model.FilterOperator.EQ, iPernr));
          afilters.push(new sap.ui.model.Filter("RequestId", sap.ui.model.FilterOperator.EQ, sRequestId));
          // afilters.push(new sap.ui.model.Filter("FormatType", sap.ui.model.FilterOperator.EQ, FormatType));
          afilters.push(new sap.ui.model.Filter("FiscalYearBegda", sap.ui.model.FilterOperator.EQ, FYStartDate));
          afilters.push(new sap.ui.model.Filter("FiscalYearEndda", sap.ui.model.FilterOperator.EQ, FYEndDate));
          await new Promise((resolve, reject) => {
            oBackEndModel.read("/OverallSummarySet()", {
              filters: afilters,
              success: function (oData, response) {
                oOverallMarksMDL.setData(oData.results);
                oViewModel.setProperty("/OverallMarksTableLength", oData.results.length);
                oViewModel.setProperty("/BusyOverallMarks", false);
                return resolve(oData);
              },
              error: function (error, response) {
                sap.m.MessageBox.error(error);
                oViewModel.setProperty("/BusyOverallMarks", false);
                return reject(error);
              }
            })
          });
        } catch (error) {
          oViewModel.setProperty("/BusyOverallMarks", false);
          let sErrorMessage;
          if (JSON.parse(error.responseText).error) {
            sErrorMessage = JSON.parse(error.responseText).error.message.value;
          }
          MessageBox.error(sErrorMessage);
        }
      },

      onPressRepresentation: async function () {
        await that.fnRepresentationAuthorization();
        that.fnGetRepAttachments();
      },

      fnRepresentationAuthorization: async function () {
        try {
          that.getView().byId("idBtnRepresentation").setEnabled(false);
          await new Promise((resolve, reject) => {
            oBackEndModel.callFunction("/IsRepresentationAllowed", {
              urlParameters: {
                Pernr: iPernr,
                FisicalYearEndda: FYEndDate,
                FisicalYearBegda: FYStartDate,
                RequestId: sRequestId
              },
              success: function (oData, response) {
                oViewModel.setProperty("/RepresentationEditFlag", oData.IsAuthorized);
                if (oData.IsAuthorized) {
                  that.getView().byId("idBtnRepresentation").setEnabled(true);
                  if (!that.RepDialog) {
                    that.RepDialog = sap.ui.xmlfragment("RepDialog",
                      "zpfappraisreq.fragment.Representation", that);
                    that.getView().addDependent(that.RepDialog);
                  }
                  that.RepDialog.open();
                }
                else {
                  if (oData.Message !== "") {
                    sap.m.MessageBox.error(oData.Message, {
                      onClose: function () {
                        if (!that.RepDialog) {
                          that.RepDialog = sap.ui.xmlfragment("RepDialog",
                            "zpfappraisreq.fragment.Representation", that);
                          that.getView().addDependent(that.RepDialog);
                        }
                        that.RepDialog.open();
                      }
                    });
                  } else {
                    if (!that.RepDialog) {
                      that.RepDialog = sap.ui.xmlfragment("RepDialog",
                        "zpfappraisreq.fragment.Representation", that);
                      that.getView().addDependent(that.RepDialog);
                    }
                    that.RepDialog.open();
                  }
                  that.getView().byId("idBtnRepresentation").setEnabled(true);
                }
                return resolve(oData);
              },
              error: function (error, response) {
                sap.m.MessageBox.error(JSON.parse(error.responseText).error.message.value);
                that.getView().byId("idBtnRepresentation").setEnabled(true);
                return reject(error);
              }
            })
          });
        }
        catch (error) {
          oViewModel.setProperty("/BusySwitchUserDialog", false);
          let sErrorMessage;
          if (JSON.parse(error.responseText).error) {
            sErrorMessage = JSON.parse(error.responseText).error.message.value;
          }
          MessageBox.error(sErrorMessage);
        }
      },

      onPressRepClose: function () {
        that.RepDialog.destroy();
        that.RepDialog = null;
      },

      // Representation Attachment
      onAddRepAttachment: function (oEvent) {
        oViewModel.setProperty("/BusyRepAttachment", true);

        var fileContent = oEvent.getParameter("files")[0] && oEvent.getParameter("files")[0];
        var oUploadCollection = oEvent.getSource();

        // Header Token
        var oCustomerHeaderToken = new sap.m.UploadCollectionParameter({
          name: "x-csrf-token",
          value: "securityTokenFromModel"
        });
        oUploadCollection.addHeaderParameter(oCustomerHeaderToken);

        var obj = {
          "FileContent": fileContent,
          "FileID": Math.floor(Math.random() * 143143),
        };

        oViewModel.oData.Attachments.Representation.push(obj);

      },

      onBeforeRepUploadStarts: function (oEvent) {
        // Header Slug
        var oCustomerHeaderSlug = new sap.m.UploadCollectionParameter({
          name: "slug",
          value: oEvent.getParameter("fileName")
        });

        oEvent.getParameters().addHeaderParameter(oCustomerHeaderSlug);

        var i = that.getView().getModel();
        var c = new sap.m.UploadCollectionParameter({
          name: "x-csrf-token",
          value: i.getSecurityToken()
        });
        that.token = c.getProperty("value");

        var sAttachSection = "06";
        var sStartDate = FYStartDate.toJSON().slice(0, 10).replaceAll('-', '');
        var sEndDate = FYEndDate.toJSON().slice(0, 10).replaceAll('-', '');
        that.slug = iPernr + "|" + sRequestId + "|" + sAttachSection + "|" + oViewModel.oData.Attachments.Representation[0].FileContent.name + "|" + sStartDate + "|" + sEndDate;

        var e = {
          "x-csrf-token": that.token,
          slug: that.slug
        };

        jQuery.ajax({
          type: "POST",
          url: i.sServiceUrl + "/AttachmentSet",
          headers: e,
          cache: false,
          contentType: false,
          processData: false,
          data: oViewModel.oData.Attachments.Representation[0].FileContent,
          async: true,
          success: function (e) {
            // Attachment get call
            oViewModel.setProperty("/BusyRepAttachment", false);
            oViewModel.oData.Attachments.Representation = [];
            that.fnGetRepAttachments();
          },
          error: function (e) {
            oViewModel.setProperty("/BusyRepAttachment", false);
          }
        })

      },

      fnGetRepAttachments: async function () {
        try {
          oViewModel.setProperty("/BusyRepAttachment", true);
          var afilters = [];
          afilters.push(new sap.ui.model.Filter("Pernr", sap.ui.model.FilterOperator.EQ, iPernr));
          afilters.push(new sap.ui.model.Filter("RequestId", sap.ui.model.FilterOperator.EQ, sRequestId));
          afilters.push(new sap.ui.model.Filter("AttachSection", sap.ui.model.FilterOperator.EQ, "06"));
          afilters.push(new sap.ui.model.Filter("FiscalYearBegda", sap.ui.model.FilterOperator.EQ, FYStartDate));
          afilters.push(new sap.ui.model.Filter("FiscalYearEndda", sap.ui.model.FilterOperator.EQ, FYEndDate));
          await new Promise((resolve, reject) => {
            oBackEndModel.read("/AttachmentSet()", {
              filters: afilters,
              success: function (oData, response) {
                oRepresentationAttachmentMDL.setData(oData.results);
                oViewModel.setProperty("/RepAttachmentLength", oData.results.length)
                oViewModel.setProperty("/BusyRepAttachment", false);
                return resolve(oData);
              },
              error: function (error, response) {
                sap.m.MessageBox.error(error);
                oViewModel.setProperty("/BusyRepAttachment", false);
                return reject(error);
              }
            })
          });
        } catch (error) {
          oViewModel.setProperty("/BusyRepAttachment", false);
          let sErrorMessage;
          if (JSON.parse(error.responseText).error) {
            sErrorMessage = JSON.parse(error.responseText).error.message.value;
          }
          MessageBox.error(sErrorMessage);
        }

      },

      onRepFileDeleted: function () {

      },

      onRepFilenameLengthExceed: function () {

      },

      onRepFileSizeExceed: function () {
        sap.m.MessageBox.error("File Size Exceeded!")
      },

      onRepTypeMissmatch: function () {

      },

      onRepUploadComplete: function () {

      },

      onRepAttachmentItemOpen: function (oEvent) {
        let sMediaSrc = oEvent.getSource().getBindingContext("RepresentationAttachmentMDL").getObject().__metadata.media_src;
        let sAttachmentURI = sMediaSrc.substring(sMediaSrc.indexOf("/sap/"), sMediaSrc.length);
        window.open(sAttachmentURI);
      },

      onRepDeleteFileItem: function (oEvent) {
        try {
          oViewModel.setProperty("/BusyRepAttachment", true);
          var sAttachmentId = oEvent.getSource().getBindingContext("RepresentationAttachmentMDL").getObject().AttachmentId;
          oBackEndModel.remove("/AttachmentSet(Pernr=" + iPernr + ",RequestId='" + encodeURIComponent(sRequestId) + "',AttachmentId='" + encodeURIComponent(sAttachmentId) + "')/$value", {
            success: function (oData, response) {
              that.fnGetRepAttachments();
              oViewModel.setProperty("/BusyRepAttachment", false);
            },
            error: function (error, response) {
              sap.m.MessageBox.error(JSON.parse(error.responseText).error.message.value);
              oViewModel.setProperty("/BusyRepAttachment", false);
            }
          });
        } catch (error) {
          oViewModel.setProperty("/BusyRepAttachment", false);
          let sErrorMessage;
          if (JSON.parse(error.responseText).error) {
            sErrorMessage = JSON.parse(error.responseText).error.message.value;
          }
          MessageBox.error(sErrorMessage);
        }
      },

      onReqValidate: function () {
        if (sap.ui.core.Fragment.byId("RepDialog", "idRepComments").getValueState() == "Error" || sap.ui.core.Fragment.byId("RepDialog", "idRepComments").getValue == "") {
          sap.m.MessageBox.error("Comments are mandatory to submit!");
          return false;
        } else return true;
      },

      onPressRepSubmit: function () {
        try {
          if (that.onReqValidate()) {
            oViewModel.setProperty("/BusyRepresentation", true);
            var oPayload = {};
            oPayload = oAppraisalDetailsMDL.oData;
            oPayload.Reqst = "09";
            oPayload.ScreenType = "OFFICER";
            oBackEndModel.setUseBatch(true);
            oBackEndModel.create("/AppraisalDetailsSet()", oPayload, {
              success: function (oData, response) {
                oViewModel.setProperty("/BusyRepresentation", false);
                if (response.statusCode == "201") {
                  sap.m.MessageBox.success("Representation is submitted successfully!", {
                    onClose: function () {
                      that.fnGetAppraisalDetails(iPernr, FYStartDate, FYEndDate);
                      that.fnGetRepAttachments();
                    }
                  });
                }
              },
              error: function (error, response) {
                sap.m.MessageBox.error(JSON.parse(error.responseText).error.message.value);
                oViewModel.setProperty("/BusyRepresentation", false);
              }
            });
          }
        }
        catch (error) {
          oViewModel.setProperty("/BusyRepresentation", false);
          let sErrorMessage;
          if (JSON.parse(error.responseText).error) {
            sErrorMessage = JSON.parse(error.responseText).error.message.value;
          }
          MessageBox.error(sErrorMessage);
        }
      },

      // onPressdownload: function () {
      //   var sServiceURL = that.getView().getModel().sServiceUrl;
      //   var url = sServiceURL + "/AttachmentSet(Pernr=" + iPernr + ",RequestId='" + encodeURIComponent(sRequestId) + "',AttachmentId='FORM-REQ')/$value";
      //   window.open(url, '_parent');
      // window.open("/sap/opu/odata/sap/ZAP_GW_APPRAISAL_SRV/AttachmentSet(Pernr=" + iPernr + ",RequestId='" + encodeURIComponent(sRequestId) + "',AttachmentId='FORM-REQ')/$value");

      // Added on (09-07-2025: Adii)
      // onPressdownload: function () {
      //   var oView = this.getView();
      //   var oModel = oView.getModel();
      //   var sServiceURL = oModel.sServiceUrl;
      //   // var sReqId = this.getView().getModel("oGlobalModel").getProperty("/RequestId");

      //   $.ajax({
      //     url: sServiceURL + "/RequestedPernrSet(Pernr=" + iPernr + ",RequestId='" + encodeURIComponent(sRequestId) + "')",
      //     method: "GET",
      //     success: function () {
      //       var sDownloadUrl = sServiceURL + "/AttachmentSet(Pernr=" + iPernr + ",RequestId='" + encodeURIComponent(sRequestId) + "',AttachmentId='FORM-AUT')/$value";
      //       window.open(sDownloadUrl, '_parent');
      //     },
      //     error: function () {
      //       sap.m.MessageToast.show("Failed to call RequestedPernrSet.");
      //     }
      //   });

      // Added on (11.07.2025: Adi)-URL Authorization 

      onPressdownload: function () {
        var oView = that.getView();
        var sServiceURL = oView.getModel().sServiceUrl;
        var url = sServiceURL + "/AttachmentSet(Pernr=" + iPernr + ",RequestId='" + encodeURIComponent(sRequestId) + "',AttachmentId='FORM-REQ')/$value";

        // fetch(url, {
        //   method: 'GET',
        //   headers: {
        //     'Accept': 'application/pdf'
        //   },
        //   credentials: 'include'
        // })
        //   .then(function (response) {
        //     if (!response.ok) {
        //       throw new Error("Failed to fetch PDF");
        //     }
        //     return response.blob();
        //   })
        //   .then(function (blob) {
        // var objectUrl = URL.createObjectURL(blob);

        var oPDFViewer = new sap.m.PDFViewer({
          source: url,
          title: "Download/Preview Appraisal Form",
          showDownloadButton: false
        });

        oView.addDependent(oPDFViewer);
        oPDFViewer.open();
        // })
        // .catch(function (error) {
        //   console.error("Error loading PDF:", error);
        // });
      },
      // Training Requirement for Subcategory
      // onChangeTrainType: function (oEvent) {
      //   let sRowID = oEvent.getSource().oParent.sId.split('-')[oEvent.getSource().oParent.sId.split('-').length - 1];
      //   iTableRowIndex = Number(sRowID.slice(3));

      //   var TrainingType = oEvent.mParameters.selectedItem.mProperties.text;

      //   var Path = oEvent.getSource().getBindingContext("TrainingMDL").getPath().split("/")[1];

      // for (var i = 0; i < TrainingMDL.oData.length; i++) {
      //   if (TrainingMDL.oData[i].Category == TrainingMDL.getProperty("/")[Path].Category) {
      //     var sMessage = "You couldn't Select Same Category";
      //     var bCompact = !!that.getView().$().closest(".sapUiSizeCompact")
      //       .length;
      //     sap.m.MessageBox.error(sMessage, {
      //       styleClass: bCompact ? "sapUiSizeCompact" : "",
      //     });
      //     return;
      //   }
      // }

      // var afilters = [];
      // afilters.push(new sap.ui.model.Filter("KeyField", sap.ui.model.FilterOperator.EQ, TrainingType));
      // oBackEndModel.read("/TrainingParameterSet()", {
      //   filters: afilters,
      //   success: function (oData, response) {
      //     oTrainMDL1.setData(oData.results);
      //   },
      //   error: function (error, response) {
      //     sap.m.MessageBox.error(JSON.parse(error.responseText).error.message.value);
      //     oViewModel.setProperty("/BusySelfAppraisalCom", false);
      //   }
      // })
      onChangeTrainType: function (oEvent) {

        var oBackEndModel = that.getOwnerComponent().getModel();
        oBackEndModel.setUseBatch(false);
        sap.ui.core.BusyIndicator.show(0);

        let sRowID = oEvent.getSource().oParent.sId.split('-')[oEvent.getSource().oParent.sId.split('-').length - 1];
        iTableRowIndex = Number(sRowID.slice(3));
        TrainingMDL.getProperty("/")[iTableRowIndex].SubCategory = "";

        var afilters = [];
        afilters.push(new sap.ui.model.Filter("KeyField", sap.ui.model.FilterOperator.EQ, "APPRAISAL"));
        oBackEndModel.read("/TrainingParameterSet()", {
          filters: afilters,
          success: function (oData, response) {
            sap.ui.core.BusyIndicator.hide();
            oTrainMDL.setData(oData.results);
            that.getTrainDet();

          },
          error: function (oError) {
            sap.ui.core.BusyIndicator.hide();
          }
        })
      },

      getTrainDet: function (oEvent) {
        if (!that.valueHelpItemTrain) {
          that.valueHelpItemTrain = new sap.m.SelectDialog({
            title: 'Items',
            contentHeight: '30%',
            contentWidth: '15%',
            search: function (oEvent) {
              var sValue = oEvent.getParameter("value");
              var oFilter = new Filter("ValueField", FilterOperator.Contains, sValue);
              var oBinding = oEvent.getParameter("itemsBinding");
              oBinding.filter([oFilter]);
            },
            confirm: function (oEvent) {
              TrainingMDL.getProperty("/")[iTableRowIndex].Category = oEvent.getParameters().selectedItem.getProperty("label");
              TrainingMDL.refresh();
              TrainingMDL.updateBindings();
            },

            items: {
              path: 'oTrainMDL>/',
              template: new sap.m.DisplayListItem({
                label: '{oTrainMDL>ValueField}',
                type: 'Active'
              })
            }
          });

          that.getView().addDependent(that.valueHelpItemTrain);
        }
        that.valueHelpItemTrain.open();
      },

      // Training Requirement for Subcategory F4

      onTrainsubChange: function (oEvent) {
        let sRowID = oEvent.getSource().oParent.sId.split('-')[oEvent.getSource().oParent.sId.split('-').length - 1];
        iTableRowIndex = Number(sRowID.slice(3));

        var TrainingType = oEvent.getSource().oPropagatedProperties.oModels.TrainingMDL.oData[iTableRowIndex].Category;

        var oBackEndModel = that.getOwnerComponent().getModel();
        oBackEndModel.setUseBatch(false);
        // sap.ui.core.BusyIndicator.show(0);
        var afilters = [];
        afilters.push(new sap.ui.model.Filter("KeyField", sap.ui.model.FilterOperator.EQ, TrainingType));
        oBackEndModel.read("/TrainingParameterSet()", {
          filters: afilters,
          success: function (oData, response) {
            oTrainMDL1.setData(oData.results);
            that.onTrainChange();
          },
          error: (that._fBackEndInvocationError)

        })
      },
      onTrainChange: function (oEvent) {
        if (!that.valueHelpItemSub) {
          that.valueHelpItemSub = new sap.m.SelectDialog({
            title: 'Items',
            contentHeight: '30%',
            contentWidth: '15%',
            search: function (oEvent) {
              var sValue = oEvent.getParameter("value");
              var oFilter = new Filter("ValueField", FilterOperator.Contains, sValue);
              var oBinding = oEvent.getParameter("itemsBinding");
              oBinding.filter([oFilter]);
            },
            confirm: function (oEvent) {
              TrainingMDL.getProperty("/")[iTableRowIndex].SubCategory = oEvent.getParameters().selectedItem.getProperty("label");
              TrainingMDL.refresh();
              TrainingMDL.updateBindings();
            },
            items: {
              path: 'oTrainMDL1>/',
              template: new sap.m.DisplayListItem({
                label: '{oTrainMDL1>ValueField}',
                type: 'Active'
              })
            }
          });

          that.getView().addDependent(that.valueHelpItemSub);
        }

        that.valueHelpItemSub.open();
      },


      onPressAdd: function (oEvent) {
        var Model = that.getView().getModel("TrainingMDL").getData();
        if (Model === undefined) {
          that.getView().getModel("TrainingMDL").setData([]);
        }
        var Model = that.getView().getModel("TrainingMDL").getData();
        Model.push({
          Category: "",
          SubCategory: "",
          Description: "",
          FiscalYearEndda: FYEndDate,
          FiscalYearBegda: FYStartDate,
          Pernr: iPernr,
          RequestId: "",
          Suggestion: ""

        });
        that.getView().getModel("TrainingMDL").setData(Model);
        if (Model.length == 5) {
          that.getView().byId("idAdd").setEnabled(false);
        }
      },

      onPressDelete: function (oEvent) {
        var selectedItem = that.getView().byId("idTrainneed").getSelectedIndices();
        var oModel = that.getView().getModel("TrainingMDL");
        var oData = oModel.getData();
        oData.splice(selectedItem, 1);
        that.getView().getModel("TrainingMDL").setData(oData);

        var Model = that.getView().getModel("TrainingMDL").getData();
        if (Model.length < 5) {
          that.getView().byId("idAdd").setEnabled(true);
        }
      },
      onSelRow: function (oEvent) {
        if (oEvent.sId) {
          that.getView().byId("idDelete").setEnabled(true);
        }
      }

    });
  });