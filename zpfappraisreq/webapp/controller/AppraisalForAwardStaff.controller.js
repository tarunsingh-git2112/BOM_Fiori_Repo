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
    var that, iLoginPernr, pernr, oDialog1, iSUPernr, oViewModel, oAppraisalYearMDL, oAppraisalDetailsMDL, oHeaderMDL, oPersonalInfoMDL, oQualificationMDL,
      oPromotionMDL, oTransferMDL, oTrainingDetailsMDL, oTrainingNeedMDL, oHealthMDL, oLeaveMDL, oDisciplinaryMDL,
      oASManagerialDimMDL, oRepresentationAttachmentMDL, oPernrValueHelpMDL, oBackEndModel, FYStartDate, FYEndDate, sRequestId, sSearchValue;

    return Controller.extend("zpfappraisreq.controller.AppraisalForAwardStaff", {

      onInit: function () {
        this.getOwnerComponent().getRouter().getRoute('AppraisalForAwardStaff').attachPatternMatched(this._onObjectMatched, this);
      },

      _onObjectMatched: async function () {
        that = this;

        var fnGetuser = sap.ushell.Container.getService("UserInfo").getUser().getId();
        iLoginPernr = fnGetuser.substring(2, 7);

        // iLoginPernr = 21383;
        // iLoginPernr = 35519;
        // iLoginPernr = 31842;
        // iLoginPernr = 25646;
        // iSUPernr = 0;

        that.getView().byId("idExitFull").setVisible(false);

        oViewModel = new JSONModel({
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
          BusyASManagerialDim: false,
          BusyRepresentation: false,
          BusyRepAttachment: false,
          BusySwitchUserDialog: false,
          BusyPernrList: false,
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
          BusyDelayBudgetary: 0,
          BusyDelayASManagerialDim: 0,
          BusyDelayRepresentation: 0,
          BusyDelayRepAttachment: 0,
          BusyDelaySwitchUserDialog: 0,
          BusyDelayPernrList: 0,
          Attachments: {
            Representation: []
          },
          RepresentationBtn: false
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

        oASManagerialDimMDL = new JSONModel([]);
        that.getView().setModel(oASManagerialDimMDL, "ASManagerialDimMDL");

        oRepresentationAttachmentMDL = new JSONModel([]);
        that.getView().setModel(oRepresentationAttachmentMDL, "RepresentationAttachmentMDL");

        oPernrValueHelpMDL = new JSONModel([]);
        that.getView().setModel(oPernrValueHelpMDL, "PernrValueHelpMDL");

        sSearchValue = "";

        oBackEndModel = that.getOwnerComponent().getModel();

        await that.fnGetAppraisalYear();
        await that.fnGetHeader(iLoginPernr, FYStartDate, FYEndDate);
        await that.fnGetAppraisalDetails(iLoginPernr, FYStartDate, FYEndDate);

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
          afilters.push(new sap.ui.model.Filter("Identifier", sap.ui.model.FilterOperator.EQ, "FY_SELECTION_LIST"));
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

      fnGetAppraisalDetails: async function (iPernr, FYStartDate, FYEndDate) {
        try {
          oViewModel.setProperty("/busyPage", true);
          await new Promise((resolve, reject) => {
            var sAppraisalDetailsCall = encodeURIComponent("Pernr=" + iPernr + ",RequestId='',FiscalYearBegda=datetime'" + FYStartDate.toJSON().slice(0, FYStartDate.toJSON().indexOf(".")) + "',FiscalYearEndda=datetime'" + FYEndDate.toJSON().slice(0, FYEndDate.toJSON().indexOf(".")) + "'");
            oBackEndModel.read("/AppraisalDetailsSet(" + sAppraisalDetailsCall + ")", {
              success: async function (oData, response) {
                oAppraisalDetailsMDL.setData(oData);
                sRequestId = oData.RequestId;
                if (oData.RepresentationEditFlag == false) {
                  oViewModel.setProperty("/RepattachBtnInvisible", true);
                  oViewModel.setProperty("/RepresentationEditFlag", false);
                }
                if (oData.SubGroup == "CL" || oData.SubGroup == "SU" || oData.SubGroup == "SP" || oData.SubGroup == "PT") {  // Awardstaff subgroups
                  await that.fnGetAppraiseeInfo(iPernr, FYStartDate, FYEndDate); // Calls to get My Information data
                }
                else {
                  that.getView().byId("myInformation").setVisible(false);
                  that.getView().byId("appraisalDetails").setVisible(false);
                  sap.m.MessageBox.information("Only AwardStaff! Use Switch user!");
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

      fnGetHeader: async function (iPernr, FYStartDate, FYEndDate) {
        try {
          oViewModel.setProperty("/busyPage", true);
          await new Promise((resolve, reject) => {
            var sHeaderCall = encodeURIComponent("Pernr=" + iPernr + ",FiscalYearBegda=datetime'" + FYStartDate.toJSON().slice(0, FYStartDate.toJSON().indexOf(".")) + "',FiscalYearEndda=datetime'" + FYEndDate.toJSON().slice(0, FYEndDate.toJSON().indexOf(".")) + "'");
            oBackEndModel.read("/EmployeeInfoSet(" + sHeaderCall + ")", {
              success: function (oData, response) {
                pernr = iPernr.toString();
                var url = window.location.href.split('#')[0];
                if ((oData.Status == "LOGOUT") && (sap.ui.Device.system.phone) || (oData.Status == "LOGOUT") && (url.includes("testbomhrms.bankofmaharashtra.bank.in")) || (oData.Status == "LOGOUT") && ((url.includes("bomstaffhrms.bankofmaharashtra.bank.in")))) {
                  that.OTP();
                } else {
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

      _fupdateOTPSuccess: function (oData) {
        sap.ui.core.BusyIndicator.hide();
        if (oData.Status == "X") {
          that.fnGetHeader(iLoginPernr, FYStartDate, FYEndDate);
        }
        else {
          sap.m.MessageBox.error("Incorrect OTP", {
            title: "Error",
            actions: [sap.m.MessageBox.Action.OK],
            EmphasizedAction: sap.m.MessageBox.Action.OK,
            onClose: function (oAction) {
              var url = window.location.href.split('#')[0];
              if ((url.includes("testbomhrms.bankofmaharashtra.bank.in"))) {
                window.location.href = "https://testbomhrms.bankofmaharashtra.bank.in/sap/public/bc/icf/logoff?sap-client=220";
              }
              if ((url.includes("bomstaffhrms.bankofmaharashtra.bank.in"))) {
                window.location.href = "https://bomstaffhrms.bankofmaharashtra.bank.in/sap/public/bc/icf/logoff?sap-client=420";
              }
            }
          });
        }
      },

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

      fnGetAppraiseeInfo: async function (iPernr, StartDate, EndDate) {
        await that.fnGetPersonalInfo(iPernr, StartDate, EndDate);
        that.fnGetQualification(iPernr, StartDate, EndDate);
        that.fnGetPromotion(iPernr, StartDate, EndDate);
        that.fnGetTransfer(iPernr, StartDate, EndDate);
        that.fnGetTrainingDetails(iPernr, StartDate, EndDate);
        that.fnGetTrainingNeed(iPernr, StartDate, EndDate);
        that.fnGetHealth(iPernr, StartDate, EndDate);
        that.fnGetLeave(iPernr, StartDate, EndDate);
        that.fnGetDisciplinary(iPernr, StartDate, EndDate);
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
          oViewModel.setProperty("/BusyTrainingNeed", true);
          var afilters = [];
          afilters.push(new sap.ui.model.Filter("Pernr", sap.ui.model.FilterOperator.EQ, iPernr));
          afilters.push(new sap.ui.model.Filter("FiscalYearBegda", sap.ui.model.FilterOperator.EQ, StartDate));
          afilters.push(new sap.ui.model.Filter("FiscalYearEndda", sap.ui.model.FilterOperator.EQ, EndDate));
          await oBackEndModel.read("/TrainingNeedSet()", {
            filters: afilters,
            success: function (oData, response) {
              oTrainingNeedMDL.setData(oData.results);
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
      handlePressYear: function (oEvent) {
        var FiscalYear = oEvent.oSource.mProperties.text;
        that.getView().getModel("AppraisalYearMDL").setProperty("/AppYear", FiscalYear);
        var Path = oEvent.oSource.oBindingContexts.AppraisalYearMDL.sPath.split("/")[1];
        FYStartDate = oAppraisalYearMDL.oData[Path].Date1;
        FYEndDate = oAppraisalYearMDL.oData[Path].Date2;

        var sActiveTab = that.getView().byId("idObjectPageLayout").getSelectedSection();

        if (sActiveTab.slice(52) == "myInformation") {
          if (iSUPernr == 0) {
            that.fnGetAppraiseeInfo(iLoginPernr, FYStartDate, FYEndDate);
          } else {
            that.fnGetAppraiseeInfo(iSUPernr, FYStartDate, FYEndDate);
          }
          oViewModel.setProperty("/RepresentationBtn", false);
        }
        if (sActiveTab.slice(52) == "appraisalDetails") {
          if (iSUPernr == 0) {
            that.fnGetASManagerialDimensionDetails(iLoginPernr, FYStartDate, FYEndDate);
          } else {
            that.fnGetASManagerialDimensionDetails(iSUPernr, FYStartDate, FYEndDate);
          }
          if (Number(oAppraisalDetailsMDL.oData.Reqst) > 8) {
            oViewModel.setProperty("/RepresentationBtn", true);
          }
          else {
            oViewModel.setProperty("/RepresentationBtn", false);
          }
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
        var oItem = oEvent.getSource(),
          aCustomData = oItem.getCustomData(),
          sTitle = aCustomData[0].getValue(),
          sIcon = aCustomData[1].getValue();

        var oPopover = new sap.m.Popover({
          contentWidth: "300px",
          title: "Status",
          content: [new sap.m.HBox({
            items: [new sap.ui.core.Icon({
              src: sIcon, color: this._getColorByState(oItem)
            }).addStyleClass("sapUiSmallMarginBegin sapUiSmallMarginEnd"),
            new sap.m.FlexBox({
              width: "100%", renderType: "Bare", direction: "Column",
              items: [new sap.m.Title({ level: sap.ui.core.TitleLevel.H1, text: sTitle })]
            })]
          }).addStyleClass("sapUiTinyMargin")],
          footer: [new sap.m.Toolbar({
            content: [new sap.m.ToolbarSpacer(), new sap.m.Button({
              text: "Close", press: function () {
                oPopover.close();
              }
            })]
          })]
        });
        oPopover.openBy(oEvent.getParameter("item"));
      },

      onChangeSection: function (oEvent) {
        var oTabTitle = oEvent.getParameters().section.getProperty("title");
        if (oTabTitle == "My Information") {
          oViewModel.setProperty("/RepresentationBtn", false);
          if (iSUPernr == 0) {
            that.fnGetAppraiseeInfo(iLoginPernr, FYStartDate, FYEndDate);
          } else {
            that.fnGetAppraiseeInfo(iSUPernr, FYStartDate, FYEndDate);
          }
        }
        if (oTabTitle == "Appraisal Details") {
          if (iSUPernr == 0) {
            that.fnGetASManagerialDimensionDetails(iLoginPernr, FYStartDate, FYEndDate);
          } else {
            that.fnGetASManagerialDimensionDetails(iSUPernr, FYStartDate, FYEndDate);
          }
          if (Number(oAppraisalDetailsMDL.oData.Reqst) > 8) {
            oViewModel.setProperty("/RepresentationBtn", true);
          }
          else {
            oViewModel.setProperty("/RepresentationBtn", false);
          }
        }
      },

      fnGetASManagerialDimensionDetails: async function (iPernr, StartDate, EndDate) {
        try {
          oViewModel.setProperty("/BusyASManagerialDim", true);
          var afilters = [];
          afilters.push(new sap.ui.model.Filter("Pernr", sap.ui.model.FilterOperator.EQ, iPernr));
          afilters.push(new sap.ui.model.Filter("RequestId", sap.ui.model.FilterOperator.EQ, sRequestId));
          afilters.push(new sap.ui.model.Filter("FiscalYearBegda", sap.ui.model.FilterOperator.EQ, StartDate));
          afilters.push(new sap.ui.model.Filter("FiscalYearEndda", sap.ui.model.FilterOperator.EQ, EndDate));
          await oBackEndModel.read("/AwardStaffDimensionSet()", {
            filters: afilters,
            success: function (oData, response) {
              oASManagerialDimMDL.setData(oData.results);
              oViewModel.setProperty("/ASManagerialDimLength", oData.results.length);
              oViewModel.setProperty("/BusyASManagerialDim", false);
            },
            error: function (error, response) {
              sap.m.MessageBox.error(JSON.parse(error.responseText).error.message.value);
              oViewModel.setProperty("/BusyASManagerialDim", false);
            }
          });
        } catch (error) {
          oViewModel.setProperty("/BusyASManagerialDim", false);
          let sErrorMessage;
          if (JSON.parse(error.responseText).error) {
            sErrorMessage = JSON.parse(error.responseText).error.message.value;
          }
          MessageBox.error(sErrorMessage);
        }
      },

      onPressRepresentation: async function () {
        if (iSUPernr == 0) {
          var iPernr = iLoginPernr;
        } else {
          iPernr = iSUPernr;
        }
        await that.fnRepresentationAuthorization(iPernr);
        that.fnGetRepAttachments(iPernr);
      },

      fnRepresentationAuthorization: async function (iPernr) {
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
        if (iSUPernr == 0) {
          var iPernr = iLoginPernr;
        } else {
          iPernr = iSUPernr;
        }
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
            that.fnGetRepAttachments(iPernr);
          },
          error: function (e) {
            oViewModel.setProperty("/BusyRepAttachment", false);
          }
        })

      },

      fnGetRepAttachments: async function (iPernr) {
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
              },
              error: function (error, response) {
                sap.m.MessageBox.error(error);
                oViewModel.setProperty("/BusyRepAttachment", false);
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
          var iPernr = oEvent.getSource().getBindingContext("RepresentationAttachmentMDL").getObject().Pernr;
          oBackEndModel.remove("/AttachmentSet(Pernr=" + iPernr + ",RequestId='" + encodeURIComponent(sRequestId) + "',AttachmentId='" + encodeURIComponent(sAttachmentId) + "')/$value", {
            success: function (oData, response) {
              that.fnGetRepAttachments(iPernr);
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
            oPayload.ScreenType = "AWARDSTAFF";
            oBackEndModel.setUseBatch(true);
            oBackEndModel.create("/AppraisalDetailsSet()", oPayload, {
              success: function (oData, response) {
                oViewModel.setProperty("/BusyRepresentation", false);
                if (response.statusCode == "201") {
                  sap.m.MessageBox.success("Representation is submitted successfully!", {
                    onClose: function () {
                      if (iSUPernr == 0) {
                        var iPernr = iLoginPernr;
                      } else {
                        iPernr = iSUPernr;
                      }
                      that.fnGetAppraisalDetails(iPernr, FYStartDate, FYEndDate);
                      that.fnGetRepAttachments(iPernr);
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

      onPressSwitchUser: function () {
        if (!that.SwitchUser) {
          that.SwitchUser = sap.ui.xmlfragment("SwitchUser",
            "zpfappraisreq.fragment.SwitchUser", that);
          that.getView().addDependent(that.SwitchUser);
        }
        that.SwitchUser.open();
        that.getView().byId("idSwitchUserBtn").setType("Emphasized");
      },

      onChangeSwitchUserPernr: function (oEvent) {
        var sEnteredPernr = oEvent.getSource().getValue();
        that.fnGetAuthorization(sEnteredPernr);
      },

      onPressOKSwitchUser: async function () {
        iSUPernr = sap.ui.core.Fragment.byId("SwitchUser", "idSwitchUserPernr").getValue();
        that.SwitchUser.destroy();
        that.SwitchUser = null;
        that.getView().byId("myInformation").setVisible(true);
        that.getView().byId("appraisalDetails").setVisible(true);

        var sActiveTab = that.getView().byId("idObjectPageLayout").getSelectedSection();

        if (sActiveTab.slice(52) == "myInformation") {
          that.fnGetAppraiseeInfo(iSUPernr, FYStartDate, FYEndDate);
          oViewModel.setProperty("/RepresentationBtn", false);
        }
        if (sActiveTab.slice(52) == "appraisalDetails") {
          that.fnGetASManagerialDimensionDetails(iSUPernr, FYStartDate, FYEndDate);
          if (Number(oAppraisalDetailsMDL.oData.Reqst) > 8) {
            oViewModel.setProperty("/RepresentationBtn", true);
          }
          else {
            oViewModel.setProperty("/RepresentationBtn", false);
          }
        }
      },

      onPressCancelSwitchUser: function () {
        that.SwitchUser.destroy();
        that.SwitchUser = null;
      },

      onPressSwitchUserValueHelp: function () {
        if (!that.ValueHelpDialog) {
          that.ValueHelpDialog = sap.ui.xmlfragment("ValueHelpDialog",
            "zpfappraisreq.fragment.ValueHelpDialog", that);
          that.getView().addDependent(that.ValueHelpDialog);
        }
        that.ValueHelpDialog.open();

        that.fnGetValueHelpPernr("", "");
      },

      fnGetValueHelpPernr: async function (SearchValue, FilterValue) {
        try {
          oViewModel.setProperty("/BusyPernrList", true);
          await new Promise((resolve, reject) => {
            oBackEndModel.callFunction("/SwitchUserPernrF4", {
              urlParameters: {
                Search: SearchValue,
                FisicalYearEndda: FYEndDate,
                FisicalYearBegda: FYStartDate,
                Filter: FilterValue
              },
              success: function (oData, response) {
                oPernrValueHelpMDL.setData(oData.results);
                oViewModel.setProperty("/BusyPernrList", false);
                return resolve(oData);
              },
              error: function (error, response) {
                sap.m.MessageBox.error(JSON.parse(error.responseText).error.message.value);
                oViewModel.setProperty("/BusyPernrList", false);
                return reject(error);
              }
            })
          });
        }
        catch (error) {
          oViewModel.setProperty("/BusyPernrList", false);
          let sErrorMessage;
          if (JSON.parse(error.responseText).error) {
            sErrorMessage = JSON.parse(error.responseText).error.message.value;
          }
          MessageBox.error(sErrorMessage);
        }
      },

      onPressPernr: function (oEvent) {
        var sSwitchUserPernr = oEvent.getSource().getBindingContext("PernrValueHelpMDL").getProperty("Key");
        that.fnGetAuthorization(sSwitchUserPernr);
      },

      fnGetAuthorization: async function (sSUPernr) {
        try {
          oViewModel.setProperty("/BusySwitchUserDialog", true);
          await new Promise((resolve, reject) => {
            oBackEndModel.callFunction("/IsSwitchUserAuthorized", {
              urlParameters: {
                Pernr: sSUPernr,
                FisicalYearEndda: FYEndDate,
                FisicalYearBegda: FYStartDate,
              },
              success: function (oData, response) {
                if (oData.IsAuthorized) {
                  // iPernr = sSUPernr;
                  sap.ui.core.Fragment.byId("SwitchUser", "idSwitchUserPernr").setValue(sSUPernr);
                  if (that.ValueHelpDialog) {
                    that.ValueHelpDialog.destroy();
                    that.ValueHelpDialog = null;
                  }
                }
                else {
                  sap.m.MessageBox.error(oData.Message);
                  if (that.ValueHelpDialog) {
                    that.ValueHelpDialog.destroy();
                    that.ValueHelpDialog = null;
                  }
                  that.SwitchUser.destroy();
                  that.SwitchUser = null;
                  that.getView().byId("myInformation").setVisible(false);
                  that.getView().byId("appraisalDetails").setVisible(false);
                }
                oViewModel.setProperty("/BusySwitchUserDialog", false);
                return resolve(oData);
              },
              error: function (error, response) {
                sap.m.MessageBox.error(JSON.parse(error.responseText).error.message.value);
                oViewModel.setProperty("/BusySwitchUserDialog", false);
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

      onValueHelpCancel: function () {
        that.ValueHelpDialog.destroy();
        that.ValueHelpDialog = null;
      },

      onSearchValueHelp: function (oEvent) {
        sSearchValue = oEvent.mParameters.query;
        that.fnGetValueHelpPernr(sSearchValue, "");
      },

      onSelectBranchCheckBox: function (oEvent) {
        that.fnGetValueHelpPernr(sSearchValue, "Branch");
      },

      onSelectZoneCheckBox: function () {
        if (sap.ui.core.Fragment.byId("ValueHelpDialog", "idBranchchk").getSelected == true) {
          that.fnGetValueHelpPernr(sSearchValue, "Branch");
        } else {
          that.fnGetValueHelpPernr(sSearchValue, "Zone");
        }

      },

      onPressSelfUser: function (oEvent) {
        that.getView().byId("idSelfUserBtn").setType("Emphasized");
        that.getView().byId("idSwitchUserBtn").setType("Transparent");
        if (oEvent.getSource().getType() !== "Emphasized") {
          var sActiveTab = that.getView().byId("idObjectPageLayout").getSelectedSection();
          if (sActiveTab.slice(52) == "myInformation") {
            that.fnGetAppraiseeInfo(iLoginPernr, FYStartDate, FYEndDate);
            oViewModel.setProperty("/RepresentationBtn", false);
          }
          if (sActiveTab.slice(52) == "appraisalDetails") {
            that.fnGetASManagerialDimensionDetails(iLoginPernr, FYStartDate, FYEndDate);
            if (Number(oAppraisalDetailsMDL.oData.Reqst) > 8) {
              oViewModel.setProperty("/RepresentationBtn", true);
            }
            else {
              oViewModel.setProperty("/RepresentationBtn", false);
            }
          }
        } else {
          sap.m.MessageToast.show("Already in self mode");
        }
      },

      onPressdownload: function () {
        // var Reqid = '';
        if (iSUPernr == 0) {
          var iPernr = iLoginPernr;
        } else {
          iPernr = iSUPernr;
        }
        var sServiceURL = this.getView().getModel().sServiceUrl;
        var url = sServiceURL + "/AttachmentSet(Pernr=" + iPernr + ",RequestId='" + encodeURIComponent(sRequestId) + "',AttachmentId='FORM-REQ')/$value";
        window.open(url, '_parent');

        // window.open("/sap/opu/odata/sap/ZAP_GW_APPRAISAL_SRV/AttachmentSet(Pernr=" + iPernr + ",RequestId='" + encodeURIComponent(sRequestId) + "',AttachmentId='FORM-REQ')/$value");
      }

    });
  });