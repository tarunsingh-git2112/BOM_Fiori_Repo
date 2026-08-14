sap.ui.define(
  [
    "sap/ui/core/mvc/Controller",
    "sap/ui/model/json/JSONModel",
    "sap/m/MessageBox",
    "sap/m/Dialog",
    "sap/m/Label",
    "sap/m/Text",
    "sap/m/Input",
    "sap/m/Button",
    "sap/m/library",
    "sap/m/UploadCollectionParameter",
    "sap/ui/model/Filter",
    "sap/ui/model/FilterOperator",
    "zencashdonation/model/formatter",
    "sap/m/TextArea",
    'sap/ui/layout/form/SimpleForm',
  ],
  /**
   * @param {typeof sap.ui.core.mvc.Controller} Controller
   */
  function (
    Controller,
    JSONModel,
    MessageBox,
    Dialog,
    Label,
    Text,
    Input,
    Button,
    MobileLibrary,
    UploadCollectionParameter,
    Filter,
    FilterOperator,
    formatter,
    TextArea,
    SimpleForm
  ) {
    "use strict";
    var oDonationMDL, oDialog1, oInItSetModel, that, pernr, OtherPernr;
    return Controller.extend("zencashdonation.controller.Donation", {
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
                  text: "Submit",
                  type: "Accept",
                  visible: "{oGlobalModel>/Submit}",
                  press: this.onPressSubmit.bind(this),
                  layoutData: new sap.m.FlexItemData({ styleClass: "iosButtonSpacing" })
                }),
                new sap.m.Button({
                  text: "Cancel",
                  type: "Reject",
                  visible: "{oGlobalModel>/Submit}",
                  press: this.onPressCancel.bind(this),
                  layoutData: new sap.m.FlexItemData({ styleClass: "iosButtonSpacing" })
                })
              ]
            });

            oToolbar.addContent(oHBox);
          }
        }

        var AttachmentModel = new sap.ui.model.json.JSONModel();
        AttachmentModel.setData([]);
        this.getView().setModel(AttachmentModel, "AttachmentModel");

        that = this;
        oInItSetModel = new JSONModel();
        this.getView().setModel(oInItSetModel, "oInItSetModel");
        oInItSetModel.setSizeLimit("10000");


      },

      onPressSwitchUser: function (oEvent) {
        MainView.onPressSwitchUser(oEvent, this, "oDonationMDL");
      },

      onAfterRendering: function () {
        if (sap.ushell) {
          var fnGetuser = sap.ushell.Container.getService("UserInfo").getUser().getId();
          pernr = fnGetuser.substring(2, 7);
        } else {
          //    pernr = "10331";
        }
        // pernr = "33343";
        OtherPernr = "";
        this.getView().byId("idFull").setVisible(true);
        this.getView().byId("idExitFull").setVisible(false);
        this.getEmployeeDetails(pernr, OtherPernr);

        if (sap.ui.Device.system.phone) {
          that.getView().byId("idPhone").setVisible(true);
          that.getView().byId("idDesktop").setVisible(false);
        } else {
          that.getView().byId("idDesktop").setVisible(true);
        }

        this.getView().getModel("oGlobalModel").setProperty("/Submit", true);
      },

      //close button will appear on mobile device - for master-detail navigation
      handleClose: function () {
        var sLayout = "OneColumn";
        this.getView().getModel("oGlobalModel").setProperty("/Layout", sLayout);
      },

      // Desktop Handling 
      onChangeDate: function (oEvent) {
        var bValid = oEvent.getParameter("valid");
        if (!bValid) {
          sap.m.MessageBox.show("Select a valid date to proceed");
          oEvent.getSource().setValueState("Error");
          return;
        } else {
          oEvent.getSource().setValueState("None");
          if (
            this.getView().byId("idDonationTypeSelect").getSelectedKey() ===
            "PL"
          ) {
            var fromDate = this.getView().byId("idDateFrom").getDateValue();
            var endDate = this.getView().byId("idDateTo").getDateValue();
            if (fromDate && endDate) {
              if (fromDate > endDate) {
                sap.m.MessageBox.show(
                  "Start Date can't be greater than End Date"
                );
                oEvent.getSource().setValueState("Error");
                return;
              } else {
                this.getView().byId("idDateFrom").setValueState("None");
                this.getView().byId("idDateTo").setValueState("None");
                var diff = Math.abs(fromDate.getTime() - endDate.getTime());
                var noOfDays = Math.ceil(diff / (1000 * 60 * 60 * 24)) + 1;
                this.getView().byId("idPLNo").setValue(noOfDays);
                var updatedDonAmt = noOfDays * this.sDonAmt;
                this.getView()
                  .byId("idAmount")
                  .setValue(updatedDonAmt.toFixed(2));
              }
            }
          }
        }
      },
      // Mobile Handling 
      onChangeDate1: function (oEvent) {
        var bValid = oEvent.getParameter("valid");
        if (!bValid) {
          sap.m.MessageBox.show("Select a valid date to proceed");
          oEvent.getSource().setValueState("Error");
          return;
        } else {
          oEvent.getSource().setValueState("None");
          if (
            this.getView().byId("idDonationTypeSelect").getSelectedKey() ===
            "PL"
          ) {
            var fromDate = this.getView().byId("idDateFrom1").getDateValue();
            var endDate = this.getView().byId("idDateTo1").getDateValue();
            if (fromDate && endDate) {
              if (fromDate > endDate) {
                sap.m.MessageBox.show(
                  "Start Date can't be greater than End Date"
                );
                oEvent.getSource().setValueState("Error");
                return;
              } else {
                this.getView().byId("idDateFrom1").setValueState("None");
                this.getView().byId("idDateTo1").setValueState("None");
                var diff = Math.abs(fromDate.getTime() - endDate.getTime());
                var noOfDays = Math.ceil(diff / (1000 * 60 * 60 * 24)) + 1;
                this.getView().byId("idPLNo").setValue(noOfDays);
                var updatedDonAmt = noOfDays * this.sDonAmt;
                this.getView()
                  .byId("idAmount")
                  .setValue(updatedDonAmt.toFixed(2));
              }
            }
          }
        }
      },
      onChangeDonationType: function (oEvent) {
        this.getView().byId("idDateFrom").setValue(null);
        this.getView().byId("idDateFrom1").setValue(null);
        this.getView().byId("idDateTo").setValue(null);
        this.getView().byId("idDateTo1").setValue(null);
        this.getView().byId("idPLNo").setValue(null);
        this.getView().byId("idAmount").setValue(null);
        this.getView().byId("UploadCollection").removeAllItems();
        var attachModel = this.getView().getModel("AttachmentModel").getData();
        attachModel.attachments = [];

        this.getView().byId("idReason").setValueState("None");
        this.getView().byId("idReason").setSelectedKey(null);
        oInItSetModel.setProperty("/ReasonList", []);


        var type = oEvent.getSource().getSelectedKey();
        if (type === "ODS") {
          this.getView().byId("rbg2").setVisible(true);
          this.getView().byId("idDateTo").setVisible(false);
          this.getView().byId("idDateTo1").setVisible(false);
          this.getView().byId("idPLNo").setVisible(false);
          this.getView().byId("idPL").setVisible(false);
          this.getView().byId("idAmount").setVisible(false);
          this.getView().byId("idDonationTypeSelect").setValueState("None");
          this.getView().byId("rbg2").setSelectedButton(null);

          //Reason set - read call
          var oBackEndModel = this.getOwnerComponent().getModel();
          var aFilters = [];
          aFilters.push(new sap.ui.model.Filter("PlType", sap.ui.model.FilterOperator.EQ, type));

          oBackEndModel.read("/ReasonSet", {
            filters: aFilters,
            success: (that._fGetReasonSuccess),
            error: (that._fBackEndInvocationError)
          });

        } else if (type === "PL") {
          this.getView().byId("idPLNo").setVisible(true);
          this.getView().byId("idDateTo").setVisible(true);
          this.getView().byId("idDateTo1").setVisible(true);
          this.getView().byId("idPL").setVisible(true);
          this.getView().byId("idAmount").setVisible(true);
          this.getView().byId("rbg2").setVisible(false);
          this.getView().byId("idDonationTypeSelect").setValueState("None");

          //Reason set - read call
          var oBackEndModel = this.getOwnerComponent().getModel();
          var bFilters = [];
          bFilters.push(new sap.ui.model.Filter("PlType", sap.ui.model.FilterOperator.EQ, type));

          oBackEndModel.read("/ReasonSet", {
            filters: bFilters,
            success: (that._fGetReasonSuccess),
            error: (that._fBackEndInvocationError)
          });

        } else {
          this.getView().byId("rbg2").setVisible(false);
          this.getView().byId("idPL").setVisible(false);
          this.getView().byId("idPLNo").setVisible(false);
          this.getView().byId("idAmount").setVisible(false);
        }
      },

      //Success Reason Set Read call
      _fGetReasonSuccess: function (oData) {
        sap.ui.core.BusyIndicator.hide();
        oInItSetModel.setProperty("/ReasonList", oData.results);
      },

      //Error Reason Set Read call
      _fBackEndInvocationError: function (oData, response) {
        sap.ui.core.BusyIndicator.hide();
        var sMsg;
        if (JSON.parse(oData.responseText).error.innererror.errordetails.length > 0) {
          sMsg = JSON.parse(oData.responseText).error.innererror.errordetails[0].message;
        } else {
          sMsg = oData.responseText;
        }
        sap.m.MessageBox.error(sMsg);
      },

      validateRequest: function () {
        var type = this.getView()
          .byId("idDonationTypeSelect")
          .getSelectedKey("");
        if (type !== "PL" && type !== "ODS") {
          this.getView().byId("idDonationTypeSelect").setValueState("Error");
          var sMessage = "Please select a valid donation type to proceed";
          var bCompact = !!this.getView().$().closest(".sapUiSizeCompact")
            .length;
          sap.m.MessageBox.error(sMessage, {
            styleClass: bCompact ? "sapUiSizeCompact" : "",
          });
          return false;
        } else if (type === "PL") {
          if (!this.getView().byId("idPLNo").getValue()) {
            this.getView().byId("idPLNo").setValueState("Error");
            // var sMessage = this.oResourceBundle.getText("validateErro");
            var sMessage = "Please enter the number of PL to be donated";
            var bCompact = !!this.getView().$().closest(".sapUiSizeCompact")
              .length;
            sap.m.MessageBox.error(sMessage, {
              styleClass: bCompact ? "sapUiSizeCompact" : "",
            });
            return false;
          } else {
            return true;
          }
        } else if (type === "ODS") {
          if (!this.getView().byId("rbg2").getSelectedButton()) {
            this.getView().byId("rbg2").setValueState("Error");
            var sMessage =
              "Please select the radio button to agree or disagree the salary donation";
            var bCompact = !!this.getView().$().closest(".sapUiSizeCompact")
              .length;
            sap.m.MessageBox.error(sMessage, {
              styleClass: bCompact ? "sapUiSizeCompact" : "",
            });
            return false;
          } else {
            return true;
          }
        }
      },

      validateDates: function () {
        var fromDate = this.getView().byId("idDateFrom").getDateValue();
        var endDate = this.getView().byId("idDateTo").getDateValue();
        var fromDate1 = this.getView().byId("idDateFrom1").getDateValue();
        var endDate1 = this.getView().byId("idDateTo1").getDateValue();
        if (!fromDate || !fromDate1) {
          var sMessage = "Please select the Start date to submit the request";
          this.getView().byId("idDateFrom").setValueState("Error");
          this.getView().byId("idDateFrom1").setValueState("Error");
          var bCompact = !!this.getView().$().closest(".sapUiSizeCompact")
            .length;
          sap.m.MessageBox.error(sMessage, {
            styleClass: bCompact ? "sapUiSizeCompact" : "",
          });
          return false;
        } else {
          if (
            this.getView().byId("idDonationTypeSelect").getSelectedKey() ===
            "PL"
          ) {
            if (!endDate || !endDate1) {
              this.getView().byId("idDateTo").setValueState("Error");
              this.getView().byId("idDateTo1").setValueState("Error");
              var sMessage = "Please select the End date to submit the request";
              var bCompact = !!this.getView().$().closest(".sapUiSizeCompact")
                .length;
              sap.m.MessageBox.error(sMessage, {
                styleClass: bCompact ? "sapUiSizeCompact" : "",
              });
              return false;
            } else {
              if (fromDate > endDate) {
                var sMessage = "Start date can't be greater than end date";
                var bCompact = !!this.getView().$().closest(".sapUiSizeCompact")
                  .length;
                sap.m.MessageBox.error(sMessage, {
                  styleClass: bCompact ? "sapUiSizeCompact" : "",
                });
                return false;
              } else {
                return true;
              }
            }
          } else {
            return true;
          }
        }
      },

      //Validate Reason
      onActionReason: function () {
        var sReason = this.getView().byId("idReason").getSelectedKey();
        if (!sReason) {
          this.getView().byId("idReason").setValueState("Error");
          return false;
        } else {
          this.getView().byId("idReason").setValueState("None");
          return true;
        }
      },

      onPressSelfUser: function () {
        if (sap.ushell) {
          var fnGetuser = sap.ushell.Container.getService("UserInfo")
            .getUser()
            .getId();
          pernr = fnGetuser.substring(2, 7);
        } else {
          //    pernr = "25646";
        }
        // pernr = "25646";
        OtherPernr = "";

        this.getEmployeeDetails(pernr, OtherPernr);
      },
      changeDateToUTC: function (oDate) {
        //for sending dates to backend
        var oTempDate = new Date(oDate.setHours("00", "00", "00", "00"));
        oDate = new Date(
          oTempDate.getTime() + oTempDate.getTimezoneOffset() * -60000
        );
        return oDate;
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

      onPressSubmit: function () {
        if (this.validateRequest() && this.validateDates() && this.onActionReason()) {
          sap.ui.core.BusyIndicator.show(0);
          var SubModel = this.getView().getModel("oDonationMDL");
          var jModel = new sap.ui.model.json.JSONModel();
          var sData = SubModel.getJSON();
          jModel.setJSON(sData);
          var index = this.getView().byId("rbg2").getSelectedIndex();
          if (index === 0) {
            jModel.oData.Status = "Agreed";
          } else {
            jModel.oData.Status = "Disagreed";
          }

          if (jModel.oData.DonationType === "PL") {
            jModel.oData.DonationType = "PL Donation";
            jModel.oData.Status = "";
          } else if (jModel.oData.DonationType === "ODS") {
            jModel.oData.DonationType = "One day salary Donation";
            jModel.oData.EndDate = jModel.oData.StartDate;
            jModel.oData.NoOfDays = "1";
            jModel.oData.DonAmt = "0.00";
          }

          jModel.oData.StartDate = new Date(jModel.oData.StartDate);
          jModel.oData.StartDate = this.changeDateToUTC(jModel.oData.StartDate);

          jModel.oData.EndDate = new Date(jModel.oData.EndDate);
          jModel.oData.EndDate = this.changeDateToUTC(jModel.oData.EndDate);

          var oDateTimeInstance = sap.ui.core.format.DateFormat.getDateTimeInstance(
            {
              pattern: "yyyyMMddHHmmss",
            }
          );
          this.RequestId =
            "DON" + oDateTimeInstance.format(new Date()) + jModel.oData.Pernr;
          jModel.oData.RequestId = this.RequestId;

          this.getView()
            .getModel()
            .create("/DonationSet", jModel.oData, {
              success: function (oData, response) {
                this.submitAttachments();
                this.refreshData();
                var pernr = oData.Pernr;
                var oFilter = [];
                var filter = new sap.ui.model.Filter(
                  "Pernr",
                  sap.ui.model.FilterOperator.EQ,
                  pernr
                );
                oFilter.push(filter);
                this.getView()
                  .getModel()
                  .read("/DonationSet", {
                    filters: oFilter,
                    success: function (oData, response) {
                      sap.ui.core.BusyIndicator.hide();
                      var bCompact = !!this.getView()
                        .$()
                        .closest(".sapUiSizeCompact").length;
                      sap.m.MessageBox.success(
                        "Request " +
                        this.RequestId +
                        " has been successfully submitted",
                        {
                          styleClass: bCompact ? "sapUiSizeCompact" : "",
                        }
                      );
                      var oHistoryModel = new sap.ui.model.json.JSONModel(
                        oData.results
                      );
                      this.getView().setModel(oHistoryModel, "oHistoryModel");
                    }.bind(this),
                    error: function (oError, response) {
                      sap.ui.core.BusyIndicator.hide();
                      // var bCompact = !!this.getView().$().closest(".sapUiSizeCompact").length;
                      var sMessage = JSON.parse(oError.responseText).error
                        .message.value;
                      sap.m.MessageBox.error(sMessage, {
                        // styleClass: bCompact ? "sapUiSizeCompact" : ""
                      });
                    },
                  });
              }.bind(this),
              error: function (oError, response) {
                sap.ui.core.BusyIndicator.hide();
                var bCompact = !!this.getView().$().closest(".sapUiSizeCompact")
                  .length;
                var sMessage = JSON.parse(oError.responseText).error.message
                  .value;
                sap.m.MessageBox.error(sMessage, {
                  styleClass: bCompact ? "sapUiSizeCompact" : "",
                });
              }.bind(this),
            });
        }
      },
      refreshData: function () {
        this.getView().byId("idDonationTypeSelect").setSelectedKey("");
        this.getView().byId("rbg2").setVisible(false);
        this.getView().byId("rbg2").setSelectedIndex(null);
        this.getView().byId("idPL").setVisible(false);
        this.getView().byId("idPLNo").setVisible(false);
        this.getView().byId("idPLNo").setValue(null);
        this.getView().byId("idReason").setSelectedKey(null);
        oInItSetModel.setProperty("/ReasonList", []);
        this.getView().byId("idReason").setValueState("None");
        this.getView().byId("idDateFrom").setValue(null);
        this.getView().byId("idDateFrom1").setValue(null);
        this.getView().byId("idDateTo").setValue(null);
        this.getView().byId("idAmount").setValue(null);
        this.getView().byId("UploadCollection").removeAllItems();
        this.getView().byId("rbg2").setSelectedButton(null);
      },
      onPressCancel: function () {
        this.refreshData();
      },
      // onSwitchUserCancel: function () {
      //   this.oSwitchUserDialog.destroy();
      //   this.oSwitchUserDialog = null;

      // },
      // // Get details of other user
      // onPressSwitchUser: function (oEvent) {
      //   if (!this.oSwitchUserDialog) {
      //     this.oSwitchUserDialog = sap.ui.xmlfragment(
      //       "zplencashdonate.Fragment.SwitchUserDialog", this);
      //     this.getView().addDependent(this.oSwitchUserDialog);
      //   }
      //   this.oSwitchUserDialog.open();
      // },
      // onSwitchUserOk: function (oEvent) {
      //   var otherUser = sap.ui.getCore().byId('idSwitchUserInput').getValue();
      //   if (otherUser) {
      //     this.oSwitchUserDialog.close();
      //     sap.ui.getCore().byId('idSwitchUserInput').setValue("");
      //     this.oSwitchUserDialog.destroy();
      //     this.oSwitchUserDialog = null;
      //     var oUser = this.getView().getModel("oDonationMDL").getProperty("/Pernr");
      //     this.getEmployeeDetails(oUser, otherUser);
      //   } else {
      //     this.oSwitchUserDialog.close();
      //   }
      // },
      getEmployeeDetails: function (pernr, OtherPernr) {
        this.getView()
          .getModel()
          .read(
            "/DonationSet(RequestId='',Pernr='" +
            pernr +
            "',OtherPernr='" +
            OtherPernr +
            "')",
            {
              success: function (oData, response) {
                var url = window.location.href.split('#')[0];
                if ((oData.Status == "LOGOUT") && (sap.ui.Device.system.phone) || (oData.Status == "LOGOUT") && (url.includes("testbomhrms.bankofmaharashtra.bank.in")) || (oData.Status == "LOGOUT") && (url.includes("bomstaffhrms.bankofmaharashtra.bank.in"))) {
                  that.OTP();
                }
                else {
                  oDonationMDL = new JSONModel(oData);
                  this.getView().setModel(oDonationMDL, "oDonationMDL");
                  oDonationMDL.setDefaultBindingMode("TwoWay");
                  oDonationMDL.setSizeLimit("10000");
                  this.sDonAmt = oData.DonAmt;
                  var oDonAmt = oData.NoOfDays * oData.DonAmt;
                  this.getView()
                    .getModel("oDonationMDL")
                    .setProperty("/DonAmt", oDonAmt.toFixed(2));
                  var oFilter = [];
                  var pernr = oData.Pernr;
                  var filter = new sap.ui.model.Filter(
                    "Pernr",
                    sap.ui.model.FilterOperator.EQ,
                    pernr
                  );
                  oFilter.push(filter);
                  this.getView()
                    .getModel()
                    .read("/DonationSet", {
                      filters: oFilter,
                      success: function (oData, response) {
                        var oHistoryModel = new sap.ui.model.json.JSONModel(
                          oData.results
                        );
                        this.getView().setModel(oHistoryModel, "oHistoryModel");
                      }.bind(this),
                      error: function (oError, response) {
                        var bCompact = !!this.getView()
                          .$()
                          .closest(".sapUiSizeCompact").length;
                        var sMessage = JSON.parse(oError.responseText).error
                          .message.value;
                        sap.m.MessageBox.error(sMessage, {
                          styleClass: bCompact ? "sapUiSizeCompact" : "",
                        });
                      },
                    });
                }
              }.bind(this),
              error: function (oError, response) {
                var bCompact = !!this.getView().$().closest(".sapUiSizeCompact")
                  .length;
                var sMessage = JSON.parse(oError.responseText).error.message
                  .value;
                sap.m.MessageBox.error(sMessage, {
                  styleClass: bCompact ? "sapUiSizeCompact" : "",
                });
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


      //upload Collection
      onChange: function (oEvent) {
        var oDataModel = this.getView().getModel();
        var oData = oDataModel.getData();
        var oUploadCollection = oEvent.getSource();
        var fileContent =
          oEvent.getParameter("files")[0] && oEvent.getParameter("files")[0];
        oDataModel.refreshSecurityToken();
        // Header Token
        var oCustomerHeaderToken = new UploadCollectionParameter({
          name: "x-csrf-token",
          value: "securityTokenFromModel",
        });
        oUploadCollection.addHeaderParameter(oCustomerHeaderToken);
        var attachments = [];
        attachments.push(oEvent.getParameters().files[0]);
        var oDateTimeInstance = sap.ui.core.format.DateFormat.getDateTimeInstance(
          {
            pattern: "yyyyMMddHHmmss",
          }
        );
        var pernr = this.getView()
          .getModel("oDonationMDL")
          .getProperty("/Pernr");

        var token = oCustomerHeaderToken.getProperty("value");
        attachments[0].Pernr = pernr;
        attachments[0].RequestId = this.RequestId;
        attachments[0].FileName = attachments[0].name;
        attachments[0].MimeType = attachments[0].type;
        attachments[0].Value = pernr;
        var attachModel = this.getView().getModel("AttachmentModel").getData();
        attachModel.push(attachments[0]);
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
        var FileName = oEvent.getParameter("files")[0].fileName;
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

      submitAttachments: function () {
        var attachments = [];
        var attachData = this.getView().getModel("AttachmentModel").getData();
        var Uploaddata = this.getView().byId("UploadCollection").getItems();
        var oDataModel = this.getView().getModel();
        if (Uploaddata.length > 0) {
          for (var i = 0; i < attachData.length; i++) {
            var obj = attachData[i];
            obj.childarray = [];
            for (var j = 0; j < Uploaddata.length; j++) {
              var obj1 = Uploaddata[j];
              if (obj.FileName === obj1.getFileName()) {
                obj.childarray.push(obj1);
                attachments.push(obj);
              }
            }
          }
          for (var i in attachments) {
            this.slug =
              attachments[i].Pernr +
              "|" +
              this.RequestId +
              "|" +
              attachments[i].FileName +
              "|";
            var e = {
              "x-csrf-token": oDataModel.getSecurityToken(),
              slug: this.slug,
            };
            jQuery.ajax({
              type: "POST",
              url: oDataModel.sServiceUrl + "/AttachmentSet",
              headers: e,
              cache: false,
              contentType: false,
              processData: false,
              data: attachments[i],
              async: true,
              success: function (oData, response) { }.bind(this),
              error: function (oError, response) {
                sap.ui.core.BusyIndicator.hide();
                var bCompact = !!this.getView().$().closest(".sapUiSizeCompact")
                  .length;
                var sMessage = JSON.parse(oError.responseText).error.message
                  .value;
                sap.m.MessageBox.error(sMessage, {
                  styleClass: bCompact ? "sapUiSizeCompact" : "",
                });
              }.bind(this),
            });
          }
        }
      },

      onChangeSection: function (oEvent) {
        var oSectionTitle = oEvent.getParameters().section._getTitle();
        // if (oEvent.getSource().getSelectedSection().slice(64) == "idHistory") {
        if (
          oSectionTitle == "Request History" ||
          oSectionTitle == "REQUEST HISTORY"
        ) {
          // this.getView().byId("idSubmit").setVisible(false);
          // this.getView().byId("idCancel").setVisible(false);
          this.getView().getModel("oGlobalModel").setProperty("/Submit", false);

        } else {
          // this.getView().byId("idSubmit").setVisible(true);
          // this.getView().byId("idCancel").setVisible(true);
          this.getView().getModel("oGlobalModel").setProperty("/Submit", true);

        }
      },
    });
  }
);
