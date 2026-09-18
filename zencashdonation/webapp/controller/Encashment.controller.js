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
    var that,
      oDialog1,
      pernr,
      OtherPernr,
      oEncashmentMDL,
      excelContent = [],
      oHistoryModel,
      oPLMDL,
      oSectionTitle;
    return Controller.extend("zencashdonation.controller.Encashment", {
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
                  type: "Emphasized",
                  visible: "{oGlobalModel>/Submit}",
                  press: this.onPressSubmit.bind(this),
                  layoutData: new sap.m.FlexItemData({ styleClass: "iosButtonSpacing" })
                }),
                new sap.m.Button({
                  text: "Cancel",
                  type: "Ghost",
                  visible: "{oGlobalModel>/Submit}",
                  press: this.onPressSubmit.bind(this),
                  layoutData: new sap.m.FlexItemData({ styleClass: "iosButtonSpacing" })
                })
              ]
            });

            oToolbar.addContent(oHBox);
          }
        }

        that = this;
        var AttachmentModel = new sap.ui.model.json.JSONModel();
        AttachmentModel.setData([]);
        this.getView().setModel(AttachmentModel, "AttachmentModel");
        var oFestivalMDL = new sap.ui.model.json.JSONModel([]);
        this.getView().setModel(oFestivalMDL, "oFestivalMDL");
        oHistoryModel = new sap.ui.model.json.JSONModel([]);
        this.getView().setModel(oHistoryModel, "oHistoryModel");


      },

      onPressSwitchUser: function (oEvent) {
        MainView.onPressSwitchUser(oEvent, this, "oEncashmentMDL");
      },

      onAfterRendering: function () {
        if (sap.ushell) {
          var fnGetuser = sap.ushell.Container.getService("UserInfo")
            .getUser()
            .getId();
          pernr = fnGetuser.substring(2, 7);
        } else {
          pernr = "10331";
        }
        // pernr = "33343";
        OtherPernr = "";
        this.getView().byId("idFull").setVisible(true);
        this.getView().byId("idExitFull").setVisible(false);

        this.getView().byId("idFestival").setVisible(false);
        this.getView().byId("idAplDate").setVisible(false);
        // this.getView().byId("idLFCReqDate").setVisible(false);
        this.getView().byId("idPLNo").setVisible(false);
        this.getView().byId("idInputGross").setVisible(false);
        this.getView().byId("idInputNet").setVisible(false);
        this.getView().byId("idEncashAmount").setVisible(false);
        this.getView().byId("idTaxAmount").setVisible(false);
        this.getView().byId("idNetPlAmount").setVisible(false);
        this.getView().byId("idReason").setVisible(false);
        this.getView().getModel("oGlobalModel").setProperty("/Submit", true);

        this.getEmployeeDetails(pernr, OtherPernr);
      },

      onChangeFestival: function (oEvent) {
        var date = oEvent.getSource().getSelectedKey();

        if (date) {
          this.getView().byId("idFestival").setValueState("None");
          this.getView()
            .getModel("oEncashmentMDL")
            .setProperty(
              "/Festival",
              oEvent.getSource().getSelectedItem().getText()
            );
        }
        date = new Date(date);
        this.getView().byId("idAplDate").setDateValue(date);
      },

      onChangeDays: function (oEvent) {
        var amount =
          oEvent.getSource().getSelectedKey() *
          this.getView().getModel("oEncashmentMDL").getProperty("/PerdayAmt");
        this.getView()
          .getModel("oEncashmentMDL")
          .setProperty("/EncashAmt", amount.toFixed(2));


        //Fetching tax and net PL Encash amt
        var pfNo = that.getView().getModel("oEncashmentMDL").getProperty("/Pernr");
        var oBackEndModel = that.getOwnerComponent().getModel("EncashoData");
        sap.ui.core.BusyIndicator.show();
        oBackEndModel.read("/TaxamtSet(Pernr='" + pfNo + "',EncashAmt=" + amount.toFixed(2) + ")", {
          // oBackEndModel.read("/SubscriptionHeaderSet()", {
          // filters: aFilters,
          success: (that._fGetTaxAmtSuccess),
          error: (that._fBackEndInvocationError)
        });

      },
      //close button will appear on mobile device - for master-detail navigation
      handleClose: function () {
        var sLayout = "OneColumn";
        this.getView().getModel("oGlobalModel").setProperty("/Layout", sLayout);
      },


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
              }
            }
          }
        }
      },

      validateRequest: function () {
        this.ValidateFlag = true;
        var oSelectedEncashmentType1 = this.getView()
          .getModel("oEncashmentMDL")
          .getProperty("/EncashType");

        if (oSelectedEncashmentType1) {
          this.getView().byId("idEncashmentType").setValueState("None");
        } else {
          this.getView().byId("idEncashmentType").setValueState("Error");
          this.ValidateFlag = false;
        }

        if (oSelectedEncashmentType1 == "Annual") {
          var Festival = this.getView().byId("idFestival").getSelectedKey();
          if (Festival) {
            this.getView().byId("idFestival").setValueState("None");
            // return true;
          } else {
            this.getView().byId("idFestival").setValueState("Error");
            var sMessage = "Please select the festival";
            var bCompact = !!this.getView().$().closest(".sapUiSizeCompact")
              .length;
            sap.m.MessageBox.error(sMessage, {
              styleClass: bCompact ? "sapUiSizeCompact" : "",
            });
            // return false;
            this.ValidateFlag = false;
          }
        }

        if (this.ValidateFlag) {
          return true;
        } else {
          return false;
        }
      },

      validateAttachment: function () {
        var oUploadCollection = this.getView().byId("UploadCollection");
        var length = oUploadCollection.getItems().length;
        if (length < 1) {
          var oResourceBundle = this.getOwnerComponent()
            .getModel("i18n")
            .getResourceBundle();
          var bCompact = !!this.getView().$().closest(".sapUiSizeCompact")
            .length;
          var sMessage =
            "Please upload necessary attachments to submit the request";
          // oResourceBundle.getText("validateAttachment");
          MessageBox.error(sMessage, {
            styleClass: bCompact ? "sapUiSizeCompact" : "",
          });
          return false;
        } else {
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
        //  pernr = "25646";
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
        // if (this.validateRequest() && this.validateAttachment()) {
        if (this.validateRequest()) {
          sap.ui.core.BusyIndicator.show(0);
          var SubModel = this.getView().getModel("oEncashmentMDL");
          var jModel = new sap.ui.model.json.JSONModel();
          var sData = SubModel.getJSON();
          jModel.setJSON(sData);

          var oDateTimeInstance = sap.ui.core.format.DateFormat.getDateTimeInstance(
            {
              pattern: "yyyyMMddHHmmss",
            }
          );
          this.RequestId =
            "PLE" +
            oDateTimeInstance.format(new Date()) +
            Number(jModel.oData.Pernr).toString();
          jModel.oData.Reqid = this.RequestId;

          //Attachments
          var oUploadCollection = this.getView().byId("UploadCollection");
          var cFiles = oUploadCollection.getItems().length;
          var uploadInfo = cFiles + " file(s)";
          //Remove deleted Attachments
          var UI_items = oUploadCollection.getItems();
          var oModelData = this.getView().getModel("AttachmentModel").getData();
          if (oModelData.length > 0) {
            for (var i = 0; i < oModelData.length; i++) {
              var attachFound = false;
              for (var j = 0; j < UI_items.length; j++) {
                if (oModelData[i].Fname == UI_items[j].getFileName()) {
                  attachFound = true;
                }
              }
              if (attachFound == false) {
                oModelData.splice(i, 1);
              }
            }
          }
          //final attachment list - to be pushed with payload
          var oModel = this.getView().getModel("AttachmentModel");
          var oModelData = oModel.getData();
          var aFinalAttachArray = [];
          for (var k = 0; k < oModelData.length; k++) {
            var aAttachObj = {
              Pernr: jModel.oData.Pernr,
              ReqId: this.RequestId,
              FileName: oModelData[k].Fname,
              Value: oModelData[k].Fdata,
              MimeType: oModelData[k].Ftype,
            };
            aFinalAttachArray.push(aAttachObj);
          }
          jModel.oData.Attachment = aFinalAttachArray;
          jModel.oData.FestivalList = [];
          jModel.oData.ApplMonYear = new Date(jModel.oData.ApplMonYear);

          this.getView()
            .getModel("EncashoData")
            .create("/PlencashSet", jModel.oData, {
              success: function (oData, response) {
                this.getView()
                  .getModel("oEncashmentMDL")
                  .setProperty("/EncashType", "");
                this.refreshData();
                var pernr = oData.Pernr;
                var OtherPernr = "";
                var oFilter = [];
                var filter = new sap.ui.model.Filter(
                  "Pernr",
                  sap.ui.model.FilterOperator.EQ,
                  pernr
                );
                oFilter.push(filter);
                this.getView()
                  .getModel("EncashoData")
                  .read(
                    "/PlencashSet(Reqid='',Pernr='" +
                    pernr +
                    "',OtherPernr='" +
                    OtherPernr +
                    "')",
                    {
                      urlParameters: {
                        $expand: "ClaimHistory",
                      },
                      filters: oFilter,
                      success: function (oData, response) {
                        this.getView()
                          .getModel("oHistoryModel")
                          .setData(oData.ClaimHistory.results);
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
                      }.bind(this),
                      error: function (oError, response) {
                        sap.ui.core.BusyIndicator.hide();
                        // var bCompact = !!this.getView().$().closest(".sapUiSizeCompact").length;
                        var sMessage = JSON.parse(oError.responseText).error
                          .message.value;
                        sap.m.MessageBox.error(sMessage, {});
                      },
                    }
                  );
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
        this.getView().byId("idReason").setValue(null);
        this.getView().byId("idFestival").setSelectedKey(null);
        this.getView().byId("idAplDate").setValue(null);
        // this.getView().byId("idLFCReqDate").setValue(null);

        this.getView().byId("idFestival").setVisible(false);
        this.getView().byId("idAplDate").setVisible(false);
        // this.getView().byId("idLFCReqDate").setVisible(false);
        this.getView().byId("idPLNo").setVisible(false);
        this.getView().byId("idInputGross").setVisible(false);
        this.getView().byId("idInputNet").setVisible(false);
        this.getView().byId("idEncashAmount").setVisible(false);
        this.getView().byId("idTaxAmount").setVisible(false);
        this.getView().byId("idNetPlAmount").setVisible(false);
        this.getView().byId("idReason").setVisible(false);

        this.getView().byId("UploadCollection").removeAllItems();
        var oModel = this.getView().getModel("AttachmentModel");
        var oModelData = oModel.getData();
        oModelData = [];
      },

      onPressCancel: function () {
        sap.ui.core.BusyIndicator.show(0);
        // if (
        //   this.getView()
        //     .byId("ObjectPageLayout")
        //     .getSelectedSection()
        //     .slice(64) == "idHistory"
        // ) {
        if (
          oSectionTitle == "Request History" ||
          oSectionTitle == "REQUEST HISTORY"
        ) {
          var obj = this.getView()
            .byId("idHistoryTable")
            .getSelectedContexts()[0]
            .getObject();
          this.getView()
            .getModel("EncashoData")
            .update(
              "/ClaimHistorySet(Reqid='" +
              obj.Reqid +
              "',Pernr='" +
              obj.Pernr +
              "',OtherPernr='" +
              obj.OtherPernr +
              "')",
              obj,
              {
                method: "PUT",
                success: function (oData, response) {
                  sap.ui.core.BusyIndicator.hide();
                  var bCompact = !!this.getView()
                    .$()
                    .closest(".sapUiSizeCompact").length;
                  sap.m.MessageBox.success("Request has been Cancelled", {
                    styleClass: bCompact ? "sapUiSizeCompact" : "",
                  });
                  var pernr = obj.Pernr;
                  var OtherPernr = "";
                  var oFilter = [];
                  var filter = new sap.ui.model.Filter(
                    "Pernr",
                    sap.ui.model.FilterOperator.EQ,
                    pernr
                  );
                  oFilter.push(filter);
                  this.getView()
                    .getModel("EncashoData")
                    .read(
                      "/PlencashSet(Reqid='',Pernr='" +
                      pernr +
                      "',OtherPernr='" +
                      OtherPernr +
                      "')",
                      {
                        urlParameters: {
                          $expand: "ClaimHistory",
                        },
                        filters: oFilter,
                        success: function (oData, response) {
                          this.getView()
                            .getModel("oHistoryModel")
                            .setData(oData.ClaimHistory.results);
                          sap.ui.core.BusyIndicator.hide();
                        }.bind(this),
                        error: function (oError, response) {
                          sap.ui.core.BusyIndicator.hide();
                          var sMessage = JSON.parse(oError.responseText).error
                            .message.value;
                          sap.m.MessageBox.error(sMessage, {});
                        },
                      }
                    );
                }.bind(this),
                error: function (oError) {
                  sap.ui.core.BusyIndicator.hide();
                  var sMessage = JSON.parse(oError.responseText).error.message
                    .value;
                  sap.m.MessageBox.error(sMessage, {});
                },
              }
            );
        } else {
          sap.ui.core.BusyIndicator.hide();
          this.getView()
            .getModel("oEncashmentMDL")
            .setProperty("/EncashType", "");
          this.refreshData();
        }
      },
      // onSwitchUserCancel: function () {
      //   this.oSwitchUserDialog.destroy();
      //   this.oSwitchUserDialog = null;

      // },
      // Get details of other user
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
      //     var oUser = this.getView().getModel("oEncashmentMDL").getProperty("/Pernr");
      //     this.getEmployeeDetails(oUser, otherUser);
      //   } else {
      //     this.oSwitchUserDialog.close();
      //   }
      // },
      getEmployeeDetails: function (pernr, OtherPernr) {
        this.getView()
          .getModel("EncashoData")
          .read(
            "/PlencashSet(Reqid='',Pernr='" +
            pernr +
            "',OtherPernr='" +
            OtherPernr +
            "')",
            {
              urlParameters: {
                $expand: "FestivalList,ClaimHistory",
              },
              success: function (oData, response) {
                var url = window.location.href.split('#')[0];
                if ((oData.Status == "LOGOUT") && (sap.ui.Device.system.phone) || (oData.Status == "LOGOUT") && (url.includes("testbomhrms.bankofmaharashtra.bank.in")) || (oData.Status == "LOGOUT") && (url.includes("bomstaffhrms.bankofmaharashtra.bank.in"))) {
                  that.OTP();
                }
                else {
                  oEncashmentMDL = new JSONModel(oData);
                  this.getView().setModel(oEncashmentMDL, "oEncashmentMDL");
                  oEncashmentMDL.setDefaultBindingMode("TwoWay");
                  oEncashmentMDL.setSizeLimit("10000");
                  var amount = 5 * this.getView().getModel("oEncashmentMDL").getProperty("/PerdayAmt");
                  this.getView().getModel("oEncashmentMDL").setProperty("/EncashAmt", amount.toFixed(2));

                  //Fetching tax and net PL Encash amt
                  if (oData.OtherPernr == "00000000") {
                    var pfNo = oData.Pernr;
                  } else {
                    var pfNo = oData.OtherPernr;
                  }
                  var oBackEndModel = that.getOwnerComponent().getModel("EncashoData");
                  oBackEndModel.read("/TaxamtSet(Pernr='" + pfNo + "',EncashAmt=" + amount.toFixed(2) + ")", {
                    // oBackEndModel.read("/SubscriptionHeaderSet()", {
                    // filters: aFilters,
                    success: (that._fGetTaxAmtSuccess),
                    error: (that._fBackEndInvocationError)
                  });


                  // var data = this.getView().getModel("oEncashmentMDL").getData();
                  // if (data.Age >= 55) {
                  //   oPLMDL = new sap.ui.model.json.JSONModel({
                  //     Days: [{ Days: "5" }, { Days: "7" }],
                  //   });
                  // } else {
                  //   oPLMDL = new sap.ui.model.json.JSONModel({
                  //     Days: [{ Days: "5" }],
                  //   });
                  // }
                  // this.getView().setModel(oPLMDL, "oPLMDL");
                  // oPLMDL.setDefaultBindingMode("TwoWay");

                  var oFestivalMDL = new sap.ui.model.json.JSONModel([]);
                  this.getView().setModel(oFestivalMDL, "oFestivalMDL");
                  this.getView()
                    .getModel("oFestivalMDL")
                    .setData(oData.FestivalList.results);
                  oFestivalMDL.setDefaultBindingMode("TwoWay");
                  this.getView()
                    .getModel("oHistoryModel")
                    .setData(oData.ClaimHistory.results);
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
                            var oBackEndModel = that.getOwnerComponent().getModel("EncashoData");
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
              var oBackEndModel = that.getOwnerComponent().getModel("EncashoData");
              oBackEndModel.setUseBatch(false);
              sap.ui.core.BusyIndicator.show();
              oBackEndModel.read("/OTPSet(Pernr='" + pernr + "',OTP_val='" + self._sOTP + "')", {
                success: (that._fupdateOTPSuccess),
                error: (that._fBackEndInvocationError1)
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

      //Read call to fetch tax and net PL Encash amt
      _fGetTaxAmtSuccess: function (oData) {
        sap.ui.core.BusyIndicator.hide();
        that.getView().getModel("oEncashmentMDL").setProperty("/TaxAmt", parseFloat(oData.TaxAmt).toFixed(2));
        that.getView().getModel("oEncashmentMDL").setProperty("/NetPlAmt", parseFloat(oData.NetPlAmt).toFixed(2));
      },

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

      //Encashment Type
      onActionEncashmentType: function (oEvent) {
        this.refreshData();
        var oSelectedEncashmentType = oEvent.getSource().getSelectedKey();
        this.changeScreen(oSelectedEncashmentType);
      },
      changeScreen: function (oSelectedEncashmentType) {
        if (oSelectedEncashmentType == "Annual") {
          this.getView().byId("idFestival").setVisible(true);
          // this.getView().byId("idLFCReqDate").setVisible(false);
          this.getView().byId("idAplDate").setVisible(true);
          this.getView().byId("idAplDate").setEditable(false);
          this.getView().byId("idPLNo").setVisible(true);
          this.getView().byId("idInputGross").setVisible(true);
          this.getView().byId("idInputNet").setVisible(true);
          this.getView().byId("idEncashAmount").setVisible(true);
          this.getView().byId("idTaxAmount").setVisible(true);
          this.getView().byId("idNetPlAmount").setVisible(true);
          this.getView().byId("idReason").setVisible(true);
          this.getView().byId("idReason").setValue("");
          this.getView().byId("idApplDate_Label").setText("Festival Date");

          //Number of PL
          // oPLMDL = new sap.ui.model.json.JSONModel([]);
          // this.getView().setModel(oPLMDL, "oPLMDL");
          var data = this.getView().getModel("oEncashmentMDL").getData();
          if (data.Age >= 55) {
            oPLMDL = new sap.ui.model.json.JSONModel({
              Days: [{ Days: "5" }, { Days: "7" }],
            });
          } else {
            oPLMDL = new sap.ui.model.json.JSONModel({
              Days: [{ Days: "5" }],
            });
          }
          this.getView().setModel(oPLMDL, "oPLMDL");
          oPLMDL.setDefaultBindingMode("TwoWay");

          //Encashment Amt
          var amount = 5 * this.getView().getModel("oEncashmentMDL").getProperty("/PerdayAmt");
          this.getView().getModel("oEncashmentMDL").setProperty("/EncashAmt", amount.toFixed(2));

          //Fetching tax and net PL Encash amt
          var pfNo = that.getView().getModel("oEncashmentMDL").getProperty("/Pernr");
          var oBackEndModel = that.getOwnerComponent().getModel("EncashoData");
          sap.ui.core.BusyIndicator.show();
          oBackEndModel.read("/TaxamtSet(Pernr='" + pfNo + "',EncashAmt=" + amount.toFixed(2) + ")", {
            success: (that._fGetTaxAmtSuccess),
            error: (that._fBackEndInvocationError)
          });


          // } else if (oSelectedEncashmentType == "LFC") {
          //   // this.getView().byId("idLFCReqDate").setVisible(true);
          //   this.getView().byId("idPLNo").setVisible(true);
          //   this.getView().byId("idInputGross").setVisible(true);
          //   this.getView().byId("idInputNet").setVisible(true);
          //   this.getView().byId("idEncashAmount").setVisible(true);
          //   this.getView().byId("idTaxAmount").setVisible(true);
          //   this.getView().byId("idNetPlAmount").setVisible(true);
          //   this.getView().byId("idReason").setVisible(true);
          //   this.getView().byId("idFestival").setVisible(false);
          //   this.getView().byId("idAplDate").setVisible(true);
          //   this.getView().byId("idAplDate").setEditable(true);
          //   this.getView().byId("idReason").setValue("");
          //   this.getView().byId("idApplDate_Label").setText("Application Date");

          //   //Number of PL
          //   // oPLMDL = new sap.ui.model.json.JSONModel([]);
          //   // this.getView().setModel(oPLMDL, "oPLMDL");
          //   oPLMDL = new sap.ui.model.json.JSONModel({
          //     Days: [{ Days: "15" }, { Days: "30" }],
          //   });
          //   this.getView().setModel(oPLMDL, "oPLMDL");
          //   oPLMDL.setDefaultBindingMode("TwoWay");

          //   //Encashment Amt
          //   var amount = 15 * this.getView().getModel("oEncashmentMDL").getProperty("/PerdayAmt");
          //   this.getView().getModel("oEncashmentMDL").setProperty("/EncashAmt", amount.toFixed(2));

          //   //Fetching tax and net PL Encash amt
          //   var pfNo = that.getView().getModel("oEncashmentMDL").getProperty("/Pernr");
          //   var oBackEndModel = that.getOwnerComponent().getModel("EncashoData");
          //   sap.ui.core.BusyIndicator.show();
          //   oBackEndModel.read("/TaxamtSet(Pernr='" + pfNo + "',EncashAmt=" + amount.toFixed(2) + ")", {
          //     success: (that._fGetTaxAmtSuccess),
          //     error: (that._fBackEndInvocationError)
          //   });


        }
      },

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

      onChangeSection: function (oEvent) {
        oSectionTitle = oEvent.getParameters().section._getTitle();
        // if (oEvent.getSource().getSelectedSection().slice(64) == "idHistory") {
        if (
          oSectionTitle == "Request History" ||
          oSectionTitle == "REQUEST HISTORY"
        ) {
          // this.getView().byId("idSubmit").setVisible(false);
          this.getView().getModel("oGlobalModel").setProperty("/Submit", false);

        } else {
          // this.getView().byId("idSubmit").setVisible(true);
          this.getView().getModel("oGlobalModel").setProperty("/Submit", true);

        }
      },
    });
  }
);
