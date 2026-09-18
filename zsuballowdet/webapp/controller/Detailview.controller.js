sap.ui.define(
  [
    "sap/ui/core/mvc/Controller",
    "sap/ui/model/json/JSONModel",
    "sap/m/MessageToast",
    "sap/m/MessageBox",
    "sap/ui/model/Filter",
    "sap/ui/model/FilterOperator",
    "sap/m/Dialog",
    "sap/m/Label",
    "sap/m/library",
    "sap/m/UploadCollectionParameter",
  ],
  /**
   * @param {typeof sap.ui.core.mvc.Controller} Controller
   */
  function (
    Controller,
    JSONModel,
    MessageToast,
    MessageBox,
    Filter,
    FilterOperator,
    Dialog,
    Label,
    library,
    UploadCollectionParameter
  ) {
    "use strict";

    return Controller.extend(
      "zsuballowdet.controller.Detailview",
      {
        onInit: function () {
          this.getOwnerComponent()
            .getRouter()
            .getRoute("Detailview")
            .attachPatternMatched(this._onObjectMatched, this);
        },

        _onObjectMatched: function (oEvent) {
          var that = this;
          sap.ui.core.BusyIndicator.hide();
          var opfno = oEvent.getParameter("arguments").PfNo;
          this.opfno = opfno;
          var that = this,
            SubAllowanceLocalMDL,
            oModel = new JSONModel();
          this.getView().byId("UploadCollection").removeAllItems();
          var SubAllowanceReqModel = new sap.ui.model.json.JSONModel();
          SubAllowanceReqModel.setData([]);
          this.getView().setModel(SubAllowanceReqModel, "SubAllowanceReqModel");

          var AttachModel = new sap.ui.model.json.JSONModel();
          AttachModel.setData([]);
          this.getView().setModel(AttachModel, "AttachModel");

          //Local Model
          SubAllowanceLocalMDL = new JSONModel([]);
          this.getView().setModel(SubAllowanceLocalMDL, "SubAllowanceLocalMDL");
          SubAllowanceLocalMDL.setSizeLimit("10000");
          if (sap.ushell) {
            var fnGetuser = sap.ushell.Container.getService("UserInfo").getUser().getId();
            var pername = fnGetuser.substring(2, 7);
            // var pername = "35326";
          }
          // var pername = "28332";
          // var pername = "22928";

          var InputFlag = "A";
          var DatePicker = "";
          var self = "";
          this.Data = [];

          this.getView()
            .getModel()
            .read(
              "/SubAllowanceSet(RequestId='" +
                self +
                "',Pernr='" +
                pername +
                "',OtherPernr='" +
                opfno +
                "',DatePicker='" +
                DatePicker +
                "',InputFlag='" +
                InputFlag +
                "')",
              {
                success: function (oData, response) {
                  this.Data.push(oData);
                  this.getView()
                    .getModel("SubAllowanceReqModel")
                    .setData(oData);
                }.bind(this),
                error: function (error, response) {
                  if (error.message === "HTTP request failed") {
                    that.onfunctionerror(error.message);
                  } else {
                    var data = JSON.parse(error.responseText);
                    if (data) {
                      var Mssg = data.error.message.value;
                      that.onfunctionerror(Mssg);
                    }
                  }
                }.bind(this),
              }
            );
          var oDateTimeInstance =
            sap.ui.core.format.DateFormat.getDateTimeInstance({
              pattern: "yyyyMMddHHmmss",
            });
          var reqKey = oDateTimeInstance.format(new Date());

          this.RequestId = "SUB" + reqKey + this.opfno;
        },

        onfunctionerror: function (mesg) {
          var that = this;
          sap.m.MessageBox.error(mesg, {
            title: "Information",
            actions: [sap.m.MessageBox.Action.OK],
            onClose: function (oAction) {
              if (oAction === "OK") {
                that.onPressNavbutton();
              }
            },
          });
        },

        onFilenameLengthExceed: function () {
          MessageToast.show("Allow only 25 Character's");
        },

        onDateChange: function (oEvent, sKey) {
          sap.ui.core.BusyIndicator.show(0);

          var oAmount = this.getView().byId("amountID"),
          oMAmt = this.getView().byId("idSAmount");

          if (!oEvent.getParameter("valid")) {
            oEvent.getSource().setValueState("Error");
            oEvent.getSource().setValueStateText("Date should be entered in format:'MM-yyy");
            oAmount.setValue("0.00");
            oMAmt.setValue("0.00");
            return;
          } else {
            oEvent.getSource().setValueState("None");
            oAmount.setValue("0.00");
            oMAmt.setValue("0.00");
            this._fnAPICall("B", oEvent.getSource().getValue());
          }
        },

        _fnAPICall: function (oVal, oDate) {
          var self = "";
          var opfno = this.opfno;
          if (sap.ushell) {
            var fnGetuser = sap.ushell.Container.getService("UserInfo").getUser().getId();
            var pername = fnGetuser.substring(2, 7);
            // var pername = "25646";
          }

          // var pername = "28332";
          // var pername = "22928";

          this.getView()
            .getModel()
            .read(
              "/SubAllowanceSet(RequestId='" +
                self +
                "',Pernr='" +
                pername +
                "',OtherPernr='" +
                opfno +
                "',DatePicker='" +
                oDate +
                "',InputFlag='" +
                oVal +
                "')",
              {
                success: function (oData, response) {
                  sap.ui.core.BusyIndicator.hide();
                  this.Data[0].Amount = oData.Amount;
                  this.Data[0].SubAmt = oData.SubAmt;
                  this.Data[0].StartDate = oData.StartDate;
                  this.Data[0].EndDate = oData.EndDate;
                  this.getView().byId("amountID").setValue(oData.Amount);
                  this.getView().byId("idSAmount").setValue(oData.SubAmt);
                  this.getView()
                    .getModel("SubAllowanceLocalMDL")
                    .setData(oData);
                }.bind(this),
                error: function (error, response) {
                  sap.ui.core.BusyIndicator.hide();

                //   var data = JSON.parse(error.responseText);
                //   var Mssg = data.error.message.value;
                //   var bCompact = !!this.getView()
                //     .$()
                //     .closest(".sapUiSizeCompact").length;
                //   sap.m.MessageBox.error(Mssg, {
                //     styleClass: bCompact ? "sapUiSizeCompact" : "",
                //   });

                  var data = JSON.parse(error.responseText);
                  if (data) {
                    var Mssg = data.error.message.value;
                    this.onfunctionerror(Mssg);
                  }
                }.bind(this),
              }
            );
        },

        onBeforeUploadStarts: function (oEvent) {
          debugger;
          var oCustomerHeaderSlug = new UploadCollectionParameter({
            name: "slug",
            value: oEvent.getParameter("fileName"),
          });
          oEvent.getParameters().addHeaderParameter(oCustomerHeaderSlug);
        },
        onChange: function (oEvent) {
          var oUploadCollection = oEvent.getSource();
          var oView = this.getView();
          var oModel = oView.getModel();
          var oModelData = oModel.getData();
          var array = [];
          array.push(oEvent.getParameters().files[0]);
          oModel.refreshSecurityToken();
          // Header Token
          var oCustomerHeaderToken = new UploadCollectionParameter({
            name: "x-csrf-token",
            value: oModel.getSecurityToken(),
          });
          oUploadCollection.addHeaderParameter(oCustomerHeaderToken);

          var pernr = this.opfno;
          var token = oCustomerHeaderToken.getProperty("value");
          var reqKey = "";
          array[0].pernr = pernr;
          array[0].ReqId = "";
          array[0].CreateDate = array[0].lastModifiedDate;
          array[0].FileName = array[0].name;
          array[0].MimeType = array[0].type;
          array[0].CreateTime = reqKey;
          array[0].Value = pernr;
          var data = JSON.parse(JSON.stringify(array));
          var jmodel = this.getView().getModel("AttachModel").getData();
          jmodel.push(array[0]);
        },
        onPressSubmit: function (oEvent) {
          var that = this,
            oMesg = "",
            sDate = this.getView().byId("startDateID"),
            // eDate = this.getView().byId("endDateID"),
            eReason = this.getView().byId("reasonId"),
            oAmount = this.getView().byId("amountID"),
            checkB = this.getView().byId("checkId").getSelected();
          if (
            sDate.getDateValue() === null ||
            sDate.getValueState() === "Error" ||
            eReason.getValue() === "" ||
            checkB === false ||
            oAmount.getValue() === ""
          ) {
            if (
              sDate.getDateValue() === null ||
              sDate.getValueState() === "Error"
            ) {
              oMesg = oMesg + " Please enter valid Month and year" + "\n";
            }

            if (oAmount.getValue() === "") {
              oMesg =
                oMesg +
                "There should be the amount for selected month to submit" +
                "\n";
            }
            if (eReason.getValue() === "") {
              oMesg = oMesg + " Please enter Reason to Submit" + "\n";
            }
            if (checkB === false) {
              oMesg = oMesg + " Please accept Information check to submit";
            }
          }

          if (oMesg !== "") {
            MessageBox.error(oMesg);
            return false;
          }
          // this.getView().byId("idBtnSubmit").setEnabled(false);
          // sap.ui.core.BusyIndicator.show(0);

          var attacharry = [];
          var data = this.getView().getModel("AttachModel").getData();
          var Uploaddata = this.getView().byId("UploadCollection").getItems();
          var oServiceModel = this.getView().getModel();
          if (Uploaddata.length > 0) {
            for (var i = 0; i < data.length; i++) {
              var obj = data[i];
              obj.childarray = [];
              for (var j = 0; j < Uploaddata.length; j++) {
                var obj1 = Uploaddata[j];
                if (obj.FileName === obj1.getFileName()) {
                  obj.childarray.push(obj1);
                  obj.ReqId = this.RequestId;
                  attacharry.push(obj);
                }
              }
            }
            var elems = attacharry;

            elems.sort();

            elems.forEach(function (value, index, arr) {
              let first_index = arr.indexOf(value);
              let last_index = arr.lastIndexOf(value);

              if (first_index !== last_index) {
                MessageToast.show("Files cannot be uploaded with same name");
                sap.ui.core.BusyIndicator.hide();
                this.getView().byId("idBtnSubmit").setEnabled(true);
                return;
              } else {
                sap.ui.core.BusyIndicator.show(0);
                that.onSubmitdetais();
                for (var i in attacharry) {
                  that.slug =
                    attacharry[i].pernr +
                    "|" +
                    attacharry[i].ReqId +
                    "|" +
                    attacharry[i].FileName;
                  var e = {
                    "x-csrf-token": oServiceModel.getSecurityToken(),
                    slug: that.slug,
                  };

                  jQuery.ajax({
                    type: "POST",

                    url: oServiceModel.sServiceUrl + "/AttachmentSet",

                    headers: e,

                    cache: false,

                    contentType: false,

                    processData: false,

                    data: attacharry[i],

                    async: true,

                    success: function (oData, response) {
                      sap.ui.core.BusyIndicator.hide();
                    },
                    error: function (error, response) {
                      sap.ui.core.BusyIndicator.hide();
                    },
                  });
                }
              }
            });
          } else {
            sap.ui.core.BusyIndicator.hide();
            var bCompact = !!this.getView().$().closest(".sapUiSizeCompact")
              .length;
            sap.m.MessageBox.error("Please Upload Attachment", {
              styleClass: bCompact ? "sapUiSizeCompact" : "",
            });
          }
        },
        onPressNavbutton: function () {
          var oRouter = sap.ui.core.UIComponent.getRouterFor(this);
          oRouter.navTo("Mainview");
        },
        onPressCancel: function () {
          this.onPressNavbutton();
        },
        onSubmitdetais: function () {
          var that = this;
          sap.ui.core.BusyIndicator.show(0);
          var reason = this.getView().byId("reasonId").getValue();
          this.Data[0].Reason = reason;
          this.Data[0].RequestId = this.RequestId;
          debugger;
          this.getView()
            .getModel()
            .create("/SubAllowanceSet", this.Data[0], {
              success: function (oData, response) {
                sap.ui.core.BusyIndicator.hide();
                this.getView().getModel("AttachModel").setData([]);
                this.getView().byId("UploadCollection").removeAllItems();
                this.getView().byId("startDateID").setValue();
                this.getView().byId("idBtnSubmit").setEnabled(true);
                sap.m.MessageBox.success(
                  this.RequestId + " Successfully Submitted",
                  {
                    title: "Information",
                    actions: [sap.m.MessageBox.Action.OK],
                    onClose: function (oAction) {
                      if (oAction === "OK") {
                        that.onPressNavbutton();
                      }
                    },
                  }
                );
              }.bind(this),
              error: function (error, response) {
                sap.ui.core.BusyIndicator.hide();
                this.getView().byId("idBtnSubmit").setEnabled(true);
                var data = JSON.parse(error.responseText);
                var Mssg = data.error.message.value;
                var bCompact = !!this.getView().$().closest(".sapUiSizeCompact")
                  .length;
                sap.m.MessageBox.error(Mssg, {
                  styleClass: bCompact ? "sapUiSizeCompact" : "",
                });
              }.bind(this),
            });
        },
      }
    );
  }
);
