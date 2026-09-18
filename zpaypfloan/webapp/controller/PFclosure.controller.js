sap.ui.define([
  "sap/ui/core/mvc/Controller",
  "sap/ui/model/json/JSONModel",
  "sap/m/MessageBox",
  "sap/m/UploadCollectionParameter",
  "sap/ui/model/Filter",
  "sap/ui/model/FilterOperator",
  "zpaypfloan/model/formatter",
  "sap/m/Dialog",
  "sap/m/Label",
  "sap/m/Text",
  "sap/m/TextArea",
  "sap/m/Button",
  "sap/m/library",
  'sap/ui/layout/form/SimpleForm',

],
  /**
   * @param {typeof sap.ui.core.mvc.Controller} Controller
   */
  function (Controller, JSONModel, MessageBox, UploadCollectionParameter, Filter, FilterOperator, formatter, Dialog, Label, Text, TextArea, Button, MobileLibrary, ButtonType, SimpleForm) {
    "use strict";
     var ButtonType = MobileLibrary.ButtonType;
    var that, oDialog1, pernr, OtherPernr, oClosureMDL, AttachmentModel, excelContent = [];
    return Controller.extend("zpaypfloan.controller.PFclosure", {

      //Added by Adii on 14.05.26
       safeErrorHandler: function (oError) {
      var sMessage = "Error occurred";

      if (oError && oError.responseText) {
        try {
          var oErr = JSON.parse(oError.responseText);
          sMessage = oErr?.error?.message?.value || sMessage;
        } catch (e) {
          try {
            sMessage = $(oError.responseText).find("message").first().text() || sMessage;
          } catch (ex) {
            sMessage = oError.message || sMessage;
          }
        }
      }

      sap.m.MessageBox.error(sMessage);
    },

      onInit: function () {
        // IOS Device Submit and Cancel Button handling
        var isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) && !window.MSStream;

        if (isIOS) {
          var oToolbar = this.byId("idFooterToolbar");
          if (oToolbar) {
            oToolbar.removeAllContent();

            var oHBox = new sap.m.HBox({
              justifyContent: "Center",
              width: "100%",
              items: [
                new sap.m.Button({
                  text: "Close Loan",
                  type: "Emphasized",
                  visible: "{ViewModel>/SubmitBtnVisible}",
                  press: this.onPressClose.bind(this),
                  layoutData: new sap.m.FlexItemData({ styleClass: "iosButtonSpacing" })
                })
              ]
            });

            oToolbar.addContent(oHBox);
          }
        }

        that = this;
        this.getOwnerComponent()
          .getRouter()
          .getRoute("PFclosure")
          .attachPatternMatched(this._onObjectMatched, this);
      },
      _onObjectMatched: function () {

        this.getView().byId("idOthersSwitchUserBtn").setVisible(true);
        this.getView().byId("idSelfSwitchUserBtn").setVisible(true);
        this.getView().byId("idFull").setVisible(true);
        this.getView().byId("idExitFull").setVisible(false);
        var date = new Date();
        this.getView().byId("idPreCloseDate").setMinDate(date);
        this.getView().byId("idPreCloseDate").setInitialFocusedDateValue(date);
        this.getView().byId("idOthersSwitchUserBtn").setVisible(true);
        this.getView().byId("idSelfSwitchUserBtn").setVisible(true);
        this.getView().getModel("oGlobalModel").setProperty("/Submit", true);

        this.branch = "N";
        this.zone = "N";
        AttachmentModel = new JSONModel([]);
        this.getView().setModel(AttachmentModel, "AttachmentModel");

        if (sap.ushell) {
          var fnGetuser = sap.ushell.Container.getService("UserInfo").getUser().getId();
          if (fnGetuser !== "DEFAULT_USER") {
            pernr = fnGetuser.substring(2, 7);
          }
          else {
            // pernr = "33343"
          }
        }
        else {
          //  pernr = "33343";
        }
        // pernr = "33343";

        OtherPernr = "";

        this.getEmployeeDetails(pernr, OtherPernr);
      },
      onAfterRendering: function () {
        // this.getView().byId("idFull").setVisible(true);
        // this.getView().byId("idExitFull").setVisible(false);
        // var date = new Date();
        // this.getView().byId("idPreCloseDate").setMinDate(date);
        // this.getView().byId("idPreCloseDate").setInitialFocusedDateValue(date);
        // this.getView().byId("idOthersSwitchUserBtn").setVisible(true);
        // this.getView().byId("idSelfSwitchUserBtn").setVisible(true);

        // this.branch = "N";
        // this.zone = "N";
        // AttachmentModel = new JSONModel([]);
        // this.getView().setModel(AttachmentModel, "AttachmentModel");
        if (sap.ushell) {
          var fnGetuser = sap.ushell.Container.getService("UserInfo").getUser().getId();
          if (fnGetuser !== "DEFAULT_USER") {
            pernr = fnGetuser.substring(2, 7);
          }
          else {
            //  pernr = "33343"
          }
        }
        else {
          //  pernr = "33343";
        }
        // pernr = "33343";
        OtherPernr = "";
        // this.getEmployeeDetails(pernr, OtherPernr);
      },

      //close button will appear on mobile device - for master-detail navigation
      handleClose: function () {
        var sLayout = "OneColumn";
        this.getView().getModel("oGlobalModel").setProperty("/Layout", sLayout);
      },
      // getEmployeeDetails: function (pernr, OtherPernr) {

      //   this.getView().getModel().read("/PreClosureSet(Pernr='" + pernr + "',OtherPernr='" + OtherPernr + "')", {
      //     urlParameters: {
      //       $expand: "Attachment",
      //     },
      //     success: function (oData, response) {
      //       var url = window.location.href.split('#')[0];
      //       if ((oData.Status_otp == "LOGOUT") && (sap.ui.Device.system.phone) || (oData.Status_otp == "LOGOUT") && (url.includes("testbomhrms.bankofmaharashtra.bank.in")) || (oData.Status_otp == "LOGOUT") && (url.includes("bomstaffhrms.bankofmaharashtra.bank.in"))) {
      //         that.OTP();
      //       } else {
      //         oClosureMDL = new JSONModel(oData);
      //         this.getView().setModel(oClosureMDL, "oClosureMDL");
      //         oClosureMDL.setDefaultBindingMode("TwoWay");
      //         this.getView().getModel("oClosureMDL").setProperty("/Pernr", Number(oData.Pernr).toString());
      //         if (oData.LoanEndDate) {
      //           this.getView().byId("idPreCloseDate").setMaxDate(oData.LoanEndDate);
      //         }
      //         // if (oData.SwitchUserFlag == false) {
      //         //   this.getView().byId("idOthersSwitchUserBtn").setVisible(true);
      //         //   this.getView().byId("idSelfSwitchUserBtn").setVisible(true);
      //         // } else {
      //         //   this.getView().byId("idOthersSwitchUserBtn").setVisible(false);
      //         //   this.getView().byId("idSelfSwitchUserBtn").setVisible(false);
      //         // }
      //         var oFilter = [];
      //         var pernr = oData.Pernr;
      //         var filter = new sap.ui.model.Filter("Pernr", sap.ui.model.FilterOperator.EQ, pernr);
      //         oFilter.push(filter);
      //         this.getView().getModel().read("/PreClosureSet", {
      //           filters: oFilter,
      //           success: function (oData, response) {
      //             var oHistoryModel = new sap.ui.model.json.JSONModel(
      //               oData.results
      //             );
      //             this.getView().setModel(oHistoryModel, "oHistoryModel");
      //           }.bind(this),
      //           error: function (oError, response) {
      //             var bCompact = !!this.getView()
      //               .$()
      //               .closest(".sapUiSizeCompact").length;
      //             var sMessage = JSON.parse(oError.responseText).error
      //               .message.value;
      //             sap.m.MessageBox.error(sMessage, {
      //               styleClass: bCompact ? "sapUiSizeCompact" : "",
      //             });
      //           }.bind(this),
      //         });
      //       }
      //     }.bind(this),
      //     error: function (oError, response) {
      //       var bCompact = !!this.getView().$().closest(".sapUiSizeCompact")
      //         .length;
      //       var sMessage = JSON.parse(oError.responseText).error.message
      //         .value;
      //       sap.m.MessageBox.error(sMessage, {
      //         styleClass: bCompact ? "sapUiSizeCompact" : "",
      //       });
      //     }.bind(this),
      //   }
      //   );
      // },

     getEmployeeDetails: function (pernr, OtherPernr) {
  pernr = (pernr || "").toString().trim().substring(0, 8).padStart(8, "0");
  if (OtherPernr) {
    OtherPernr = OtherPernr.toString().trim();
    OtherPernr = OtherPernr.substring(0, 8);
    OtherPernr = OtherPernr.padStart(8, "0");
  } else {
    OtherPernr = ""; 
  }

  this.getView().getModel().read(
    "/PreClosureSet(Pernr='" + pernr + "',OtherPernr='" + OtherPernr + "')",
    {
      urlParameters: {
        $expand: "Attachment",
      },

      success: function (oData, response) {
        var url = window.location.href.split('#')[0];

        if ((oData.Status_otp == "LOGOUT") && (sap.ui.Device.system.phone) ||
            (oData.Status_otp == "LOGOUT") && (url.includes("testbomhrms.bankofmaharashtra.bank.in")) ||
            (oData.Status_otp == "LOGOUT") && (url.includes("bomstaffhrms.bankofmaharashtra.bank.in"))) {

          that.OTP();

        } else {

          oClosureMDL = new JSONModel(oData);
          this.getView().setModel(oClosureMDL, "oClosureMDL");
          oClosureMDL.setDefaultBindingMode("TwoWay");
          this.getView()
            .getModel("oClosureMDL")
            .setProperty("/Pernr", Number(oData.Pernr).toString());

          if (oData.LoanEndDate) {
            this.getView().byId("idPreCloseDate").setMaxDate(oData.LoanEndDate);
          }

          var oFilter = [];
          var pernr = oData.Pernr;
          var filter = new sap.ui.model.Filter(
            "Pernr",
            sap.ui.model.FilterOperator.EQ,
            pernr
          );

          oFilter.push(filter);

          this.getView().getModel().read("/PreClosureSet", {
            filters: oFilter,

            success: function (oData, response) {
              var oHistoryModel = new sap.ui.model.json.JSONModel(oData.results);
              this.getView().setModel(oHistoryModel, "oHistoryModel");
            }.bind(this),

            error: function (oError, response) {
              this.safeErrorHandler(oError);
            }.bind(this),
          });
        }
      }.bind(this),

      error: function (oError, response) {
        this.safeErrorHandler(oError);
      }.bind(this),
    }
  );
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
                              error: (that._fBackEndInvocationError2)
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
              // if (OTP == self._sOTP) {
              if (self._sOTP == "") {
                sap.m.MessageBox.error("Please the OTP");
                return;
              }
              var oBackEndModel = that.getOwnerComponent().getModel();
              oBackEndModel.setUseBatch(false);
              sap.ui.core.BusyIndicator.show();
              oBackEndModel.read("/OTPSet(Pernr='" + pernr + "',OTP_val='" + self._sOTP + "')", {
                success: (that._fupdateOTPSuccess),
                error: (that._fBackEndInvocationError2)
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
          that.getEmployeeDetails(pernr, OtherPernr);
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
                  window.location.href = "https://testbomhrms.bankofmaharashtra.bank.in:44300/sap/public/bc/icf/logoff?sap-client=220";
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

      _fBackEndInvocationError2: function (oData, response) {
        sap.ui.core.BusyIndicator.hide();
        var Mssg = oData.responseText.slice(72, 101);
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
      onChangeDate: function (oEvent) {
        var bValid = oEvent.getParameter("valid");
        if (!bValid) {
          sap.m.MessageBox.show("Select a valid date to proceed");
          oEvent.getSource().setValueState("Error");
          return;
        } else {
          oEvent.getSource().setValueState("None");
        }

      },
      onChangeSection: function (oEvent) {
        var oSectionTitle = oEvent.getParameters().section._getTitle();
        if (oSectionTitle == "Request History") {
          // this.getView().byId("idClose").setVisible(false);
          this.getView().getModel("oGlobalModel").setProperty("/Submit", false);
        } else {
          // this.getView().byId("idClose").setVisible(true);
          this.getView().getModel("oGlobalModel").setProperty("/Submit", true);
        }
      },

      onChangeReasonType: function (oEvent) {

        var reason = oEvent.getSource().getSelectedKey();
        if (reason) {
          oEvent.getSource().setValueState("None");
        }
      },

      onChangeAppDate: function (oEvent) {
        var bValid = oEvent.getParameter("valid");
        if (!bValid) {
          sap.m.MessageBox.show("Select a valid date to proceed");
          oEvent.getSource().setValueState("Error");
          return;
        } else {
          oEvent.getSource().setValueState("None");
        }
      },
      onChangeReason: function (oEvent) {
        if (oEvent.getSource().getValue()) {
          oEvent.getSource().setValueState("None");
        }
      },

      onPressSelfUser: function () {
        if (sap.ushell) {
          var fnGetuser = sap.ushell.Container.getService("UserInfo")
            .getUser()
            .getId();
          var pernr = fnGetuser.substring(2, 7);
        } else {
          // var pernr = "33343";
        }

        var otherUser = "";

        this.getEmployeeDetails(pernr, otherUser);
      },

      // Get details of other user
      // onPressSwitchUser: function (oEvent) {
      //   MainView.onPressSwitchUser(oEvent, this, "oClosureMDL");
      // },
onPressSwitchUser: function (oEvent) {

  var oModel = this.getView().getModel("oClosureMDL");
  var sPernr = "";
  if (oModel) {
    sPernr = oModel.getProperty("/Pernr");
  }

  if (!sPernr && pernr) {
    sPernr = pernr;
  }

  if (!sPernr) {
    sap.m.MessageBox.error("Employee data not loaded yet.");
    return;
  }

  MainView.onPressSwitchUser(oEvent, this, sPernr);
},

      //Payload Attachment
      onChange: function (oEvent) {
        var oUploadCollection = oEvent.getSource();
        // Header Token
        var oCustomerHeaderToken = new sap.m.UploadCollectionParameter({
          name: "x-csrf-token",
          value: "securityTokenFromModel",
        });
        oUploadCollection.addHeaderParameter(oCustomerHeaderToken);

        //files with same name - not allowed
        var fileContent =
          oEvent.getParameter("files")[0] && oEvent.getParameter("files")[0];
        var uploadedFileNam = fileContent.name;
        var UI_items = oEvent.getSource().getItems();
        for (var a = 0; a < UI_items.length; a++) {
          if (uploadedFileNam == UI_items[a].getFileName()) {
            var msg =
              "Files cannot be uploaded with same name. Please rename the file and try uploading again";
            MessageBox.success(msg, {
              title: "Information",
            });
            oEvent.getSource().removeItem(a);
            return;
          }
        }

        excelContent = [];
        that = this;
        if (
          window.File &&
          window.FileReader &&
          window.FileList &&
          window.Blob
        ) {
          this.handleFileSelect(oEvent);
        } else {
        }
      },
      handleFileSelect: function (evt) {
        var ftype1;
        var filedata = [];
        var j = 0;
        var files = evt.getParameters().files;
        for (var i = 0; i < files.length; i++) {
          var file = files[i];
          var reader = new FileReader();
          var Linum = j;
          var fname = file.name;
          var ftype = file.type;
          if (ftype === "image/jpeg") {
            ftype1 = ".JPG";
          } else if (
            ftype ===
            "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
          ) {
            ftype1 = ".xlsx";
          } else if (ftype === "application/kswps") {
            ftype1 = ".PDF";
          } else {
            ftype1 = ftype;
          }
          reader.onload = function (readerEvt) {
            var binaryString;
            if (!readerEvt) {
              binaryString = reader.content;
            } else {
              binaryString = readerEvt.target.result;
            }
            var base64 = btoa(binaryString);
            var xfdata = {
              Linum: Linum.toString(),
              Fname: fname.toString(),
              Ftype: ftype1.toString(),
              Fdata: base64,
            };
            filedata.push(xfdata);
            excelContent.push(filedata);
            // aUploadedAtttachArray.push(xfdata);
            var oModel = that.getView().getModel("AttachmentModel");
            var oModelData = oModel.getData();
            oModelData.push(xfdata);
          };
          if (FileReader.prototype.readAsBinaryString === undefined) {
            FileReader.prototype.readAsBinaryString = function (fileData) {
              var binary = "";
              var pt = this;
              var reader = new FileReader();
              reader.onload = function (readerEvt) {
                var bytes = new Uint8Array(reader.result);
                var length = bytes.byteLength;
                for (var i = 0; i < length; i++) {
                  binary += String.fromCharCode(bytes[i]);
                }
                pt.content = binary;
                $(pt).trigger("onload");
              };
              reader.readAsArrayBuffer(fileData);
              excelContent.push(filedata);
            };
          }
          reader.readAsBinaryString(file);
          j = j + 1;
        }
      },

      onFileDeleted: function (oEvent) {
        this.deleteItemById(oEvent.getParameter("documentId"));
      },

      onStartUpload: function (oEvent) {
        var oUploadCollection = this.getView().byId("UploadCollection");
        var cFiles = oUploadCollection.getItems().length;
        var uploadInfo = cFiles + " file(s)";

        if (cFiles > 0) {
          oUploadCollection.upload();
        }
      },

      onBeforeUploadStarts: function (oEvent) {
        var oSlug = new UploadCollectionParameter({
          name: "slug",
          value: oEvent.getParameter("fileName"),
        });
        oEvent.getParameters().addHeaderParameter(oSlug);
      },

      onUploadComplete: function (oEvent) {
        var sUploadedFileName = oEvent.getParameter("files")[0].fileName;
        var oUploadCollection = this.getView().byId("UploadCollection");
        for (var i = 0; i < oUploadCollection.getItems().length; i++) {
          if (
            oUploadCollection.getItems()[i].getFileName() === sUploadedFileName
          ) {
            oUploadCollection.removeItem(oUploadCollection.getItems()[i]);
            break;
          }
        }
      },

      onSelectChange: function (oEvent) {
        var oUploadCollection = this.getView().byId("UploadCollection");
        oUploadCollection.setShowSeparators(
          oEvent.getParameters().selectedItem.getProperty("key")
        );
      },

      onPressCancel: function () {
        this.getView().getModel("AttachmentModel").setData([]);
        this.getView().byId("UploadCollection").removeAllItems();
      },

      onPressClose: function () {
        sap.ui.core.BusyIndicator.show();
        var loanModel = this.getView().getModel("oClosureMDL");
        var jModel = new sap.ui.model.json.JSONModel();
        var data = loanModel.getJSON();
        jModel.setJSON(data);
        jModel.oData.PreclosureDate = new Date(jModel.oData.PreclosureDate);
        jModel.oData.Doj = new Date(jModel.oData.Doj);
        var oDateTimeInstance = sap.ui.core.format.DateFormat.getDateTimeInstance(
          {
            pattern: "yyyyMMddHHmmss",
          }
        );
        this.RequestId =
          "PFC" + oDateTimeInstance.format(new Date()) + Number(jModel.oData.Pernr).toString();
        jModel.oData.RequestId = this.RequestId;
        var oModel = this.getView().getModel("AttachmentModel");
        var oModelData = oModel.getData();
        var aFinalAttachArray = [];
        for (var k = 0; k < oModelData.length; k++) {
          var aAttachObj = {
            Pernr: jModel.oData.Pernr,
            RequestId: this.RequestId,
            FileName: oModelData[k].Fname,
            Value: oModelData[k].Fdata,
            MimeType: oModelData[k].Ftype,
          };
          aFinalAttachArray.push(aAttachObj);
        }
        jModel.oData.Attachment = aFinalAttachArray;
        jModel.oData.RequestId = this.RequestId;
        jModel.oData.LoanEndDate = new Date(jModel.oData.LoanEndDate);
        jModel.oData.RepaymentBegda = new Date(jModel.oData.RepaymentBegda);
        jModel.oData.RepaymentEndda = new Date(jModel.oData.RepaymentEndda);
        jModel.oData.InterestBegda = new Date(jModel.oData.InterestBegda);
        jModel.oData.InterestEndda = new Date(jModel.oData.InterestEndda);
        this.getView().byId("idClose").setEnabled(false);
        this.getView().getModel().create("/PreClosureSet", jModel.oData, {
          success: function (oData, response) {
            sap.ui.core.BusyIndicator.hide();
            sap.m.MessageBox.success(
              "PF Loan Pre-closure Application with id " +
              this.RequestId +
              " has been successfully submitted"
            );
            var oFilter = [];
            var pernr = this.getView()
              .getModel("oClosureMDL")
              .getProperty("/Pernr");
            var filter = new sap.ui.model.Filter(
              "Pernr",
              sap.ui.model.FilterOperator.EQ,
              pernr
            );
            oFilter.push(filter);
            this.getView()
              .getModel()
              .read("/PreClosureSet", {
                filters: oFilter,
                success: function (oData, response) {
                  var oHistoryModel = new sap.ui.model.json.JSONModel(
                    oData.results
                  );
                  this.getView().setModel(oHistoryModel, "oHistoryModel");
                }.bind(this),
                error: function (oError, response) { },
              });
            this.refreshData();
          }.bind(this),
          error: function (oError) {
            this.getView().byId("idClose").setEnabled(true);
            sap.ui.core.BusyIndicator.hide();
            if (
              JSON.parse(oError.responseText).error.innererror.errordetails
                .length > 0
            ) {
              sMsg = JSON.parse(oError.responseText).error.innererror
                .errordetails[0].message;
            } else {
              var sMsg = $(oError.responseText)
                .find("message")
                .first()
                .text();
            }
            sap.m.MessageBox.error(sMsg);
          }.bind(this),
        });
      },

      handleFullScreen: function () {
        var sLayout = "MidColumnFullScreen";
        this.getView().getModel("oGlobalModel").setProperty("/Layout", sLayout);
        this.getView().byId("idFull").setVisible(false);
        this.getView().byId("idExitFull").setVisible(true);
      },

      handleExitFullScreen: function () {
        var sLayout = "TwoColumnsMidExpanded";
        this.getView().getModel("oGlobalModel").setProperty("/Layout", sLayout);
        this.getView().byId("idFull").setVisible(true);
        this.getView().byId("idExitFull").setVisible(false);
      },

    });
  });
