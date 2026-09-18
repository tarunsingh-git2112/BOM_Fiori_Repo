var prevTab, currTab, oUser;
sap.ui.define([
  "sap/ui/core/mvc/Controller",
  "sap/ui/model/json/JSONModel",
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
  /**
   * @param {typeof sap.ui.core.mvc.Controller} Controller
   */
  function (Controller, JSONModel, MessageToast, MessageBox, Dialog, Button, Text, Label, TextArea, MobileLibrary, SimpleForm) {
    "use strict";
    var ButtonType = MobileLibrary.ButtonType;
    var pernr, oDialog1, oHeaderMDL, that, OtherPernr;
    return Controller.extend("zpyincomtax.controller.Regime", {
      onInit: function () {
        this.getOwnerComponent().getRouter().getRoute("Regime").attachPatternMatched(this._onObjectMatched, this);
      },
      _onObjectMatched: function () {
        that = this;
        OtherPernr = "";
        if (sap.ushell) {
          var fnGetuser = sap.ushell.Container.getService("UserInfo").getUser().getId();
          if (fnGetuser !== 'DEFAULT_USER') {
            pernr = fnGetuser.substring(2, 7);
          }
          else {
            //   pernr = "35326";
            // pernr = "18348";
          }
        }
        else {
          // pernr = "18348";
        }
         //pernr = "33343";

        // this.oHeaderset(OtherPernr);
        this.oDatafetchRegime(OtherPernr);
      },

      handleFullScreen: function () {
        var sLayout = "MidColumnFullScreen";
        that.getView().getModel("oGlobalModel").setProperty("/Layout", sLayout);
        that.getView().byId("btnEScreen").setVisible(true);
        that.getView().byId("btnfScreen").setVisible(false);
      },

      handleExitFullScreen: function () {
        var sLayout = "TwoColumnsMidExpanded";
        that.getView().getModel("oGlobalModel").setProperty("/Layout", sLayout);
        that.getView().byId("btnfScreen").setVisible(true);
        that.getView().byId("btnEScreen").setVisible(false);
      },

      //close button will appear on mobile device - for master-detail navigation
      handleClose: function () {
        var sLayout = "OneColumn";
        this.getView().getModel("oGlobalModel").setProperty("/Layout", sLayout);
      },

      onPressSelfUser: function () {
        this._onObjectMatched();
      },
      oHeaderset: function (OtherPernr) {
        this.getOwnerComponent().getModel().read("/HeaderSet(Pernr='" + pernr + "',OtherPernr='" + OtherPernr + "')", {
          urlParameters: {
            "$expand": "z80d585,z80c586,z_581,Z_584,Zlic,Attachment"
          },
          success: function (oData, response) {

            oHeaderMDL = new JSONModel(oData);
            this.getView().setModel(oHeaderMDL, "oHeaderMDL");
            oHeaderMDL.setDefaultBindingMode("TwoWay");
            oHeaderMDL.setSizeLimit("10000");


          }.bind(this),
          error: function (oError, response) {
            var bCompact = !!this.getView().$().closest(".sapUiSizeCompact").length;
            var sMessage = JSON.parse(oError.responseText).error.message.value;
            sap.m.MessageBox.error(
              sMessage, {
              styleClass: bCompact ? "sapUiSizeCompact" : ""
            });
          }.bind(this)
        });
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
                              error: (that._fBackEndInvocationError)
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
                error: (that._fBackEndInvocationError)
              });
              oDialog1.destroy();
              // } else {
              //     sap.m.MessageBox.error("Incorrect OTP", {
              //         title: "Error",
              //         actions: [sap.m.MessageBox.Action.OK],
              //         EmphasizedAction: sap.m.MessageBox.Action.OK,
              //         onClose: function (oAction) {
              //             if (oAction === "OK") {
              //                 window.location.href = "https://testbomhrms.bankofmaharashtra.in:44300/sap/public/bc/icf/logoff?sap-client=220";
              //             }
              //         }
              //     });
              // }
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
          that.oDatafetchRegime(OtherPernr);
        }
        else {
          sap.m.MessageBox.error("Incorrect OTP", {
            title: "Error",
            actions: [sap.m.MessageBox.Action.OK],
            EmphasizedAction: sap.m.MessageBox.Action.OK,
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
        }
      },

      CaptchaCopy: function () {
        $('#captchacheck').on("paste", function (e) {
          e.preventDefault();
        });
      },

      _fBackEndInvocationError: function (oData, response) {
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


      oDatafetchRegime: function (OtherPernr) {

        this.getOwnerComponent().getModel().read("/RegimeSet(Pernr='" + pernr + "',OtherPernr='" + OtherPernr + "')", {
          success: function (oData, response) {
            var url = window.location.href.split('#')[0];
            if ((oData.Status == "LOGOUT") && (sap.ui.Device.system.phone) || (oData.Status == "LOGOUT") && (url.includes("testbomhrms.bankofmaharashtra.bank.in")) || (oData.Status == "LOGOUT") && (url.includes("bomstaffhrms.bankofmaharashtra.bank.in"))) {
              that.OTP();
            } else {
              var RegimeModel = new sap.ui.model.json.JSONModel(oData);

              this.getView().setModel(RegimeModel, "RegimeModel");

              if (oData.DispFlag == 'X') {
                this.getView().byId("CbSelRegime").setSelectedKey(oData.RegimeSelected);
                this.getView().byId("CbSelRegime").setEnabled(false);
                this.getView().byId("btApply").setEnabled(false);
              } else {
                this.getView().byId("CbSelRegime").setSelectedKey(oData.RegimeSelected);
                this.getView().byId("CbSelRegime").setEnabled(true);
                this.getView().byId("btApply").setEnabled(true);
              }
              this.oHeaderset(OtherPernr);
            }
          }.bind(this),
          error: function (error, response) {
          }.bind(this)
        });
      },
      dateForSap: function (inDate) {
        var tdDt = new Date(inDate);
        var h = tdDt.getUTCHours();
        var min = tdDt.getUTCMinutes() + 1;
        var sec = tdDt.getUTCSeconds() + 1;

        var uDtYyyy = '';
        var year = '';
        var mth = '';
        var day = '';
        var month = '';
        var fDay = '';
        year = tdDt.getFullYear();
        mth = tdDt.getMonth();
        day = tdDt.getDate();

        if (mth < 10) {
          month = (+(mth) + 1);
          if (month < 10) {
            month = "0" + month;
          }
        } else
          month = "" + (+(mth) + 1);
        if (day < 10)
          fDay = '0' + day;
        else
          fDay = "" + day;
        uDtYyyy = year + "-" + month + "-" + fDay;

        var outDate = uDtYyyy + "T" + h + ":" + min + ":" + sec;
        return outDate;
      },

      onapplyRegime: function () {
        if (sap.ushell) {
          var fnGetuser = sap.ushell.Container.getService("UserInfo").getUser().getId();
          if (fnGetuser !== 'DEFAULT_USER') {
            oUser = fnGetuser.substring(2, 7);
          }
        }
        var SelRegime = this.getView().byId("CbSelRegime").getSelectedKey();
        var oDatTime1 = new Date();
        var oDatTime2 = this.dateForSap(oDatTime1);
        var this1 = this;
        var oMode = this.getView().getModel("RegimeModel");
        var jModel = {
          "Pernr": oMode.oData.Pernr,
          "CreateDate": null,
          "EndDate": null,
          "RegimeSelected": SelRegime,
          "OtherPernr": oMode.oData.OtherPernr,
        };
        sap.ui.core.BusyIndicator.show();
        this.getOwnerComponent().getModel().create("/RegimeSet", jModel, {
          success: function (oData, response) {
            sap.ui.core.BusyIndicator.hide(0);

            var bCompact = !!this1.getView().$().closest(".sapUiSizeCompact").length;
            this1.getView().byId("CbSelRegime").setEnabled(false);
            this1.getView().byId("btApply").setEnabled(false);
            sap.m.MessageBox.success("Regime has been saved successfully "
              , {
                styleClass: bCompact ? "sapUiSizeCompact" : ""
              });

          },
          error: function (oError) {
            sap.ui.core.BusyIndicator.hide(0);
            if (JSON.parse(oError.responseText).error.innererror.errordetails.length > 0) {
              sMsg = JSON.parse(oError.responseText).error.innererror.errordetails[0].message;
            } else {
              var sMsg = $(oError.responseText).find('message').first().text();
            }
            sap.m.MessageBox.error(sMsg);
          }.bind(this)
        });
      },

      // Get details of other user
      onPressSwitchUser: function (oEvent) {
        MasterView.onPressSwitchUser(oEvent, this, "RegimeModel");
      },

    });
  });
